package com.codex.planebattle;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;

public final class PlaneBattleServer {
    private static final String GAME_NAME = "雷霆空战";
    private static final String VERSION = "1.0.0";
    private static final List<String> DESKTOP_CONTROLS = List.of(
            "WASD / 方向键移动战机",
            "鼠标拖拽也能控制方向",
            "空格释放 EMP 清屏技能"
    );
    private static final List<String> MOBILE_CONTROLS = List.of(
            "手指在战场上拖动战机",
            "右下角 EMP 按钮释放技能",
            "可添加到主屏作为轻量 App 使用"
    );
    private static final List<String> TIPS = List.of(
            "击落敌机会积攒 EMP 能量，满格后可以清场。",
            "连击越高，分数倍率越高。",
            "重装敌机和 BOSS 的子弹速度更快，优先处理。"
    );

    public static void main(String[] args) throws IOException {
        ServerOptions options = ServerOptions.from(args);
        Files.createDirectories(options.webRoot());
        Files.createDirectories(options.dataDir());

        ScoreStore scoreStore = new ScoreStore(options.dataDir().resolve("leaderboard.tsv"));
        SessionRegistry sessionRegistry = new SessionRegistry();

        HttpServer server = HttpServer.create(new InetSocketAddress(options.host(), options.port()), 0);
        ExecutorService executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor();
        server.setExecutor(executor);

        server.createContext("/api/health", exchange -> withCommonHeaders(exchange, () -> handleHealth(exchange)));
        server.createContext("/api/config", exchange -> withCommonHeaders(exchange, () -> handleConfig(exchange, scoreStore)));
        server.createContext("/api/sessions", exchange -> withCommonHeaders(exchange, () -> handleSessions(exchange, sessionRegistry)));
        server.createContext("/api/scores", exchange -> withCommonHeaders(exchange, () -> handleScores(exchange, scoreStore, sessionRegistry)));
        server.createContext("/", exchange -> withCommonHeaders(exchange, () -> handleStatic(exchange, options.webRoot())));

        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            server.stop(0);
            executor.shutdown();
        }));

        server.start();

        System.out.println();
        System.out.printf("%s server started.%n", GAME_NAME);
        System.out.printf("Local access: http://localhost:%d%n", options.port());
        System.out.printf("LAN access  : http://%s:%d%n", options.host(), options.port());
        System.out.printf("Web root    : %s%n", options.webRoot());
        System.out.printf("Data dir    : %s%n", options.dataDir());
        System.out.println();
    }

    private static void handleHealth(HttpExchange exchange) throws IOException {
        ensureMethod(exchange, "GET");
        writeJson(exchange, 200, """
                {
                  "ok": true,
                  "service": "%s",
                  "timestamp": "%s"
                }
                """.formatted(
                escapeJson(GAME_NAME),
                escapeJson(Instant.now().toString())
        ));
    }

    private static void handleConfig(HttpExchange exchange, ScoreStore scoreStore) throws IOException {
        ensureMethod(exchange, "GET");
        List<ScoreStore.ScoreEntry> leaderboard = scoreStore.top(10);
        String payload = "{"
                + "\"ok\":true,"
                + "\"gameName\":\"" + escapeJson(GAME_NAME) + "\","
                + "\"version\":\"" + VERSION + "\","
                + "\"serverTime\":\"" + escapeJson(Instant.now().toString()) + "\","
                + "\"desktopControls\":" + quoteList(DESKTOP_CONTROLS) + ","
                + "\"mobileControls\":" + quoteList(MOBILE_CONTROLS) + ","
                + "\"tips\":" + quoteList(TIPS) + ","
                + "\"leaderboard\":" + leaderboardJson(leaderboard)
                + "}";

        writeJson(exchange, 200, payload);
    }

    private static void handleSessions(HttpExchange exchange, SessionRegistry sessionRegistry) throws IOException {
        ensureMethod(exchange, "POST");
        Map<String, String> form = readForm(exchange);
        String playerName = sanitizePlayerName(form.getOrDefault("playerName", "Ace Pilot"));
        String sessionId = sessionRegistry.create(playerName);

        String payload = "{"
                + "\"ok\":true,"
                + "\"sessionId\":\"" + escapeJson(sessionId) + "\","
                + "\"playerName\":\"" + escapeJson(playerName) + "\","
                + "\"createdAt\":\"" + escapeJson(Instant.now().toString()) + "\""
                + "}";

        writeJson(exchange, 200, payload);
    }

    private static void handleScores(
            HttpExchange exchange,
            ScoreStore scoreStore,
            SessionRegistry sessionRegistry
    ) throws IOException {
        String method = exchange.getRequestMethod();
        if ("GET".equalsIgnoreCase(method)) {
            List<ScoreStore.ScoreEntry> leaderboard = scoreStore.top(20);
            String payload = "{"
                    + "\"ok\":true,"
                    + "\"totalEntries\":" + scoreStore.totalEntries() + ","
                    + "\"leaderboard\":" + leaderboardJson(leaderboard)
                    + "}";
            writeJson(exchange, 200, payload);
            return;
        }

        if (!"POST".equalsIgnoreCase(method)) {
            writeError(exchange, 405, "Only GET and POST are allowed for /api/scores.");
            return;
        }

        Map<String, String> form = readForm(exchange);
        String sessionId = form.getOrDefault("sessionId", "").trim();
        if (sessionRegistry.isDuplicateSubmission(sessionId)) {
            writeError(exchange, 409, "This battle record has already been submitted.");
            return;
        }

        String playerName = sanitizePlayerName(form.getOrDefault("playerName", "Ace Pilot"));
        int score = clamp(parseInt(form.getOrDefault("score", "0"), 0), 0, 999_999);
        double survivalSeconds = clamp(parseDouble(form.getOrDefault("survivalSeconds", "0"), 0), 0, 7_200);
        int enemiesDefeated = clamp(parseInt(form.getOrDefault("enemiesDefeated", "0"), 0), 0, 9_999);

        ScoreStore.SubmissionResult result = scoreStore.addScore(
                sessionId,
                playerName,
                score,
                survivalSeconds,
                enemiesDefeated
        );
        sessionRegistry.markSubmitted(sessionId);

        String payload = "{"
                + "\"ok\":true,"
                + "\"rank\":" + result.rank() + ","
                + "\"totalEntries\":" + result.totalEntries() + ","
                + "\"entry\":" + scoreEntryJson(result.entry(), result.rank()) + ","
                + "\"leaderboard\":" + leaderboardJson(result.leaderboard())
                + "}";

        writeJson(exchange, 200, payload);
    }

    private static void handleStatic(HttpExchange exchange, Path webRoot) throws IOException {
        ensureMethod(exchange, "GET");

        String rawPath = exchange.getRequestURI().getPath();
        String requestPath = rawPath == null || rawPath.isBlank() || "/".equals(rawPath)
                ? "index.html"
                : URLDecoder.decode(rawPath.substring(1), StandardCharsets.UTF_8);

        Path target = webRoot.resolve(requestPath).normalize();
        if (!target.startsWith(webRoot) || Files.isDirectory(target) || !Files.exists(target)) {
            writeError(exchange, 404, "The requested page was not found.");
            return;
        }

        byte[] body = Files.readAllBytes(target);
        Headers headers = exchange.getResponseHeaders();
        headers.set("Content-Type", contentType(target));
        headers.set("Cache-Control", "no-store, max-age=0");
        headers.set("X-Content-Type-Options", "nosniff");
        exchange.sendResponseHeaders(200, body.length);
        exchange.getResponseBody().write(body);
        exchange.close();
    }

    private static void withCommonHeaders(HttpExchange exchange, ExchangeAction action) throws IOException {
        Headers headers = exchange.getResponseHeaders();
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
        headers.set("Referrer-Policy", "same-origin");

        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
            return;
        }

        try {
            action.execute();
        } catch (MethodNotAllowedException exception) {
            writeError(exchange, 405, exception.getMessage());
        } catch (IllegalArgumentException exception) {
            writeError(exchange, 400, exception.getMessage());
        } catch (Exception exception) {
            exception.printStackTrace();
            writeError(exchange, 500, "The server encountered an unexpected error.");
        }
    }

    private static void ensureMethod(HttpExchange exchange, String expectedMethod) {
        if (!expectedMethod.equalsIgnoreCase(exchange.getRequestMethod())) {
            throw new MethodNotAllowedException("Expected " + expectedMethod + " request.");
        }
    }

    private static Map<String, String> readForm(HttpExchange exchange) throws IOException {
        String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> values = new LinkedHashMap<>();

        if (body.isBlank()) {
            return values;
        }

        for (String pair : body.split("&")) {
            if (pair.isBlank()) {
                continue;
            }

            int equalsIndex = pair.indexOf('=');
            String rawKey = equalsIndex >= 0 ? pair.substring(0, equalsIndex) : pair;
            String rawValue = equalsIndex >= 0 ? pair.substring(equalsIndex + 1) : "";
            String key = URLDecoder.decode(rawKey, StandardCharsets.UTF_8);
            String value = URLDecoder.decode(rawValue, StandardCharsets.UTF_8);
            values.put(key, value);
        }

        return values;
    }

    private static String leaderboardJson(List<ScoreStore.ScoreEntry> entries) {
        StringBuilder builder = new StringBuilder();
        builder.append('[');
        for (int index = 0; index < entries.size(); index++) {
            if (index > 0) {
                builder.append(',');
            }
            builder.append(scoreEntryJson(entries.get(index), index + 1));
        }
        builder.append(']');
        return builder.toString();
    }

    private static String scoreEntryJson(ScoreStore.ScoreEntry entry, int rank) {
        return "{"
                + "\"rank\":" + rank + ","
                + "\"playerName\":\"" + escapeJson(entry.playerName()) + "\","
                + "\"score\":" + entry.score() + ","
                + "\"survivalSeconds\":" + formatNumber(entry.survivalSeconds()) + ","
                + "\"enemiesDefeated\":" + entry.enemiesDefeated() + ","
                + "\"createdAt\":\"" + escapeJson(entry.createdAt().toString()) + "\""
                + "}";
    }

    private static String quoteList(List<String> values) {
        StringBuilder builder = new StringBuilder("[");
        for (int index = 0; index < values.size(); index++) {
            if (index > 0) {
                builder.append(',');
            }
            builder.append('"').append(escapeJson(values.get(index))).append('"');
        }
        builder.append(']');
        return builder.toString();
    }

    private static String sanitizePlayerName(String rawName) {
        String compact = rawName == null ? "" : rawName.trim().replaceAll("\\s+", " ");
        if (compact.isBlank()) {
            return "Ace Pilot";
        }

        int maxCodePoints = 14;
        if (compact.codePointCount(0, compact.length()) <= maxCodePoints) {
            return compact;
        }
        return compact.substring(0, compact.offsetByCodePoints(0, maxCodePoints));
    }

    private static int parseInt(String value, int fallback) {
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException ignored) {
            return fallback;
        }
    }

    private static double parseDouble(String value, double fallback) {
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException ignored) {
            return fallback;
        }
    }

    private static int clamp(int value, int min, int max) {
        return Math.max(min, Math.min(max, value));
    }

    private static double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private static String formatNumber(double value) {
        return String.format(Locale.US, "%.1f", value);
    }

    private static String escapeJson(String value) {
        StringBuilder builder = new StringBuilder(value.length() + 8);
        for (int index = 0; index < value.length(); index++) {
            char current = value.charAt(index);
            switch (current) {
                case '\\' -> builder.append("\\\\");
                case '"' -> builder.append("\\\"");
                case '\n' -> builder.append("\\n");
                case '\r' -> builder.append("\\r");
                case '\t' -> builder.append("\\t");
                default -> {
                    if (current < 0x20) {
                        builder.append(String.format("\\u%04x", (int) current));
                    } else {
                        builder.append(current);
                    }
                }
            }
        }
        return builder.toString();
    }

    private static String contentType(Path file) {
        String name = file.getFileName().toString().toLowerCase(Locale.ROOT);
        if (name.endsWith(".html")) {
            return "text/html; charset=utf-8";
        }
        if (name.endsWith(".css")) {
            return "text/css; charset=utf-8";
        }
        if (name.endsWith(".js")) {
            return "application/javascript; charset=utf-8";
        }
        if (name.endsWith(".webmanifest")) {
            return "application/manifest+json; charset=utf-8";
        }
        if (name.endsWith(".svg")) {
            return "image/svg+xml; charset=utf-8";
        }
        if (name.endsWith(".json")) {
            return "application/json; charset=utf-8";
        }
        return "application/octet-stream";
    }

    private static void writeJson(HttpExchange exchange, int statusCode, String payload) throws IOException {
        byte[] body = payload.getBytes(StandardCharsets.UTF_8);
        Headers headers = exchange.getResponseHeaders();
        headers.set("Content-Type", "application/json; charset=utf-8");
        headers.set("X-Content-Type-Options", "nosniff");
        exchange.sendResponseHeaders(statusCode, body.length);
        exchange.getResponseBody().write(body);
        exchange.close();
    }

    private static void writeError(HttpExchange exchange, int statusCode, String message) throws IOException {
        String payload = "{"
                + "\"ok\":false,"
                + "\"message\":\"" + escapeJson(message) + "\""
                + "}";
        writeJson(exchange, statusCode, payload);
    }

    private record ServerOptions(String host, int port, Path webRoot, Path dataDir) {
        private static ServerOptions from(String[] args) {
            Map<String, String> values = new LinkedHashMap<>();
            for (String arg : args) {
                if (!arg.startsWith("--")) {
                    continue;
                }

                int index = arg.indexOf('=');
                if (index < 0) {
                    continue;
                }

                values.put(arg.substring(2, index), arg.substring(index + 1));
            }

            Path home = Path.of(values.getOrDefault("home", ".")).toAbsolutePath().normalize();
            String host = values.getOrDefault("host", "0.0.0.0");
            int port = clamp(parseInt(values.getOrDefault("port", "8080"), 8080), 1, 65535);
            Path webRoot = resolvePath(home, values.getOrDefault("web-root", "web"));
            Path dataDir = resolvePath(home, values.getOrDefault("data-dir", "data"));
            return new ServerOptions(host, port, webRoot, dataDir);
        }

        private static Path resolvePath(Path home, String value) {
            Path candidate = Path.of(value);
            return candidate.isAbsolute() ? candidate.normalize() : home.resolve(candidate).normalize();
        }
    }

    private static final class SessionRegistry {
        private final Map<String, Boolean> submittedSessions = new ConcurrentHashMap<>();

        private String create(String playerName) {
            String sessionId = UUID.randomUUID().toString();
            submittedSessions.put(sessionId, Boolean.FALSE);
            return sessionId;
        }

        private boolean isDuplicateSubmission(String sessionId) {
            if (sessionId == null || sessionId.isBlank()) {
                return false;
            }
            return Boolean.TRUE.equals(submittedSessions.get(sessionId));
        }

        private void markSubmitted(String sessionId) {
            if (sessionId == null || sessionId.isBlank()) {
                return;
            }
            submittedSessions.put(sessionId, Boolean.TRUE);
        }
    }

    @FunctionalInterface
    private interface ExchangeAction {
        void execute() throws Exception;
    }

    private static final class MethodNotAllowedException extends RuntimeException {
        private MethodNotAllowedException(String message) {
            super(message);
        }
    }
}
