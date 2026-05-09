package com.codex.planebattle;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;

public final class ScoreStore {
    private static final Comparator<ScoreEntry> RANKING = Comparator
            .comparingInt(ScoreEntry::score)
            .reversed()
            .thenComparing(Comparator.comparingDouble(ScoreEntry::survivalSeconds).reversed())
            .thenComparing(Comparator.comparingInt(ScoreEntry::enemiesDefeated).reversed())
            .thenComparing(ScoreEntry::createdAt);

    private final Path storageFile;
    private final List<ScoreEntry> scores = new ArrayList<>();

    public ScoreStore(Path storageFile) throws IOException {
        this.storageFile = storageFile;
        Path parent = storageFile.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }

        if (Files.exists(storageFile)) {
            load();
        } else {
            Files.writeString(storageFile, "", StandardCharsets.UTF_8);
        }
    }

    public synchronized SubmissionResult addScore(
            String sessionId,
            String playerName,
            int score,
            double survivalSeconds,
            int enemiesDefeated
    ) throws IOException {
        ScoreEntry entry = new ScoreEntry(
                playerName,
                score,
                survivalSeconds,
                enemiesDefeated,
                Instant.now(),
                sessionId
        );

        scores.add(entry);
        scores.sort(RANKING);
        save();

        int rank = scores.indexOf(entry) + 1;
        return new SubmissionResult(entry, rank, top(10), scores.size());
    }

    public synchronized List<ScoreEntry> top(int limit) {
        int end = Math.min(limit, scores.size());
        return List.copyOf(scores.subList(0, end));
    }

    public synchronized int totalEntries() {
        return scores.size();
    }

    private void load() throws IOException {
        scores.clear();

        for (String line : Files.readAllLines(storageFile, StandardCharsets.UTF_8)) {
            if (line.isBlank()) {
                continue;
            }

            String[] parts = line.split("\t", -1);
            if (parts.length < 6) {
                continue;
            }

            try {
                String playerName = new String(Base64.getDecoder().decode(parts[0]), StandardCharsets.UTF_8);
                int score = Integer.parseInt(parts[1]);
                double survivalSeconds = Long.parseLong(parts[2]) / 1000.0;
                int enemiesDefeated = Integer.parseInt(parts[3]);
                Instant createdAt = Instant.parse(parts[4]);
                String sessionId = parts[5];

                scores.add(new ScoreEntry(
                        playerName,
                        score,
                        survivalSeconds,
                        enemiesDefeated,
                        createdAt,
                        sessionId
                ));
            } catch (RuntimeException ignored) {
                // Skip malformed rows while keeping the rest of the leaderboard usable.
            }
        }

        scores.sort(RANKING);
    }

    private void save() throws IOException {
        StringBuilder builder = new StringBuilder();
        for (ScoreEntry entry : scores) {
            builder.append(Base64.getEncoder().encodeToString(entry.playerName().getBytes(StandardCharsets.UTF_8)))
                    .append('\t')
                    .append(entry.score())
                    .append('\t')
                    .append(Math.round(entry.survivalSeconds() * 1000))
                    .append('\t')
                    .append(entry.enemiesDefeated())
                    .append('\t')
                    .append(entry.createdAt())
                    .append('\t')
                    .append(entry.sessionId())
                    .append('\n');
        }

        Files.writeString(storageFile, builder.toString(), StandardCharsets.UTF_8);
    }

    public record ScoreEntry(
            String playerName,
            int score,
            double survivalSeconds,
            int enemiesDefeated,
            Instant createdAt,
            String sessionId
    ) {
    }

    public record SubmissionResult(
            ScoreEntry entry,
            int rank,
            List<ScoreEntry> leaderboard,
            int totalEntries
    ) {
    }
}

