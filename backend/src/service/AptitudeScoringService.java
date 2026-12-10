package service;

import model.AptitudeProblem;

import java.util.*;

/**
 * Deterministic, balanced 3-Track Aptitude Readiness Scoring Engine.
 *
 * Evaluates Aptitude readiness independently across THREE tracks:
 * 1. Quantitative Aptitude (40% Weight)
 * 2. Logical and Analytical Reasoning (35% Weight)
 * 3. Verbal Ability (25% Weight)
 *
 * Within each track, score is calculated from:
 * - Topic Coverage (40%): Breadth and depth across canonical track topics (requires >= 3 problems/topic for full credit)
 * - Difficulty Balance (30%): Demonstrated proficiency across Easy (25%), Medium (50%), Hard (25%)
 * - Practice Volume (30%): Progress against track volume benchmark (Quant: 30, Logical: 20, Verbal: 15)
 *
 * Formula:
 * Overall Aptitude Score = (Quant Score × 0.40) + (Logical Score × 0.35) + (Verbal Score × 0.25)
 */
public class AptitudeScoringService {

    public static final double WEIGHT_QUANT = 0.40;
    public static final double WEIGHT_LOGICAL = 0.35;
    public static final double WEIGHT_VERBAL = 0.25;

    // Track volume targets (for campus screening readiness)
    public static final int TARGET_QUANT_VOLUME = 30;
    public static final int TARGET_LOGICAL_VOLUME = 20;
    public static final int TARGET_VERBAL_VOLUME = 15;
    public static final int DEFAULT_TARGET_PER_TOPIC = 3;

    // Canonical Topics for Track 1: Quantitative Aptitude (22 topics)
    public static final List<String> QUANT_TOPICS = List.of(
            "Numbers", "Divisibility", "HCF and LCM", "Simplification", "Percentage",
            "Profit and Loss", "Simple Interest", "Compound Interest", "Ratio and Proportion",
            "Averages", "Mixture and Allegation", "Time and Work", "Pipes and Cisterns",
            "Time, Speed and Distance", "Problems on Trains", "Boats and Streams",
            "Permutation and Combination", "Probability", "Mensuration", "Data Interpretation",
            "Series and Progression", "Relations and Functions"
    );

    // Canonical Topics for Track 2: Logical and Analytical Reasoning (11 topics)
    public static final List<String> LOGICAL_TOPICS = List.of(
            "Number and Letter Series", "Coding and Decoding", "Blood Relations",
            "Direction Sense", "Seating Arrangement", "Puzzles", "Syllogisms",
            "Statement and Conclusion", "Ranking and Order", "Analogy", "Classification"
    );

    // Canonical Topics for Track 3: Verbal Ability (6 topics)
    public static final List<String> VERBAL_TOPICS = List.of(
            "Grammar & Sentence Correction", "Vocabulary & Synonyms/Antonyms",
            "Sentence Completion", "Reading Comprehension", "Para Jumbles", "Error Detection"
    );

    private int targetPerTopic = DEFAULT_TARGET_PER_TOPIC;

    public AptitudeScoringService() {
        this(DEFAULT_TARGET_PER_TOPIC);
    }

    public AptitudeScoringService(int targetPerTopic) {
        this.targetPerTopic = Math.max(1, targetPerTopic);
    }

    public int getTargetPerTopic() {
        return targetPerTopic;
    }

    public void setTargetPerTopic(int targetPerTopic) {
        this.targetPerTopic = Math.max(1, targetPerTopic);
    }

    /**
     * Map a topic name to its corresponding canonical aptitude track.
     */
    public static String getTrackForTopic(String topicName) {
        if (topicName == null || topicName.isBlank()) return "Quantitative Aptitude";
        String norm = topicName.trim().toLowerCase();

        for (String t : VERBAL_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) {
                return "Verbal Ability";
            }
        }
        for (String t : LOGICAL_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) {
                return "Logical and Analytical Reasoning";
            }
        }
        for (String t : QUANT_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) {
                return "Quantitative Aptitude";
            }
        }

        // Keywords
        if (norm.contains("verbal") || norm.contains("grammar") || norm.contains("vocab") ||
                norm.contains("sentence") || norm.contains("comprehension") || norm.contains("passage") || norm.contains("para")) {
            return "Verbal Ability";
        }
        if (norm.contains("logical") || norm.contains("reasoning") || norm.contains("series") ||
                norm.contains("puzzle") || norm.contains("blood") || norm.contains("coding") ||
                norm.contains("syllogism") || norm.contains("direction") || norm.contains("analogy")) {
            return "Logical and Analytical Reasoning";
        }

        return "Quantitative Aptitude";
    }

    /**
     * Normalize topic to its canonical name.
     */
    public static String toCanonicalTopic(String topic) {
        if (topic == null || topic.isBlank()) return "Numbers";
        String norm = topic.trim().toLowerCase();

        for (String t : QUANT_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) return t;
        }
        for (String t : LOGICAL_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) return t;
        }
        for (String t : VERBAL_TOPICS) {
            if (norm.equals(t.toLowerCase()) || norm.contains(t.toLowerCase()) || t.toLowerCase().contains(norm)) return t;
        }
        return topic.trim();
    }

    /**
     * Calculate comprehensive, normalized 3-track Aptitude readiness metrics.
     */
    public Map<String, Object> calculateScore(List<AptitudeProblem> problems, Map<String, Integer> legacyProgress) {
        if (problems == null) problems = Collections.emptyList();
        if (legacyProgress == null) legacyProgress = Collections.emptyMap();

        // 1. Filter completed problems
        List<AptitudeProblem> completedProblems = new ArrayList<>();
        for (AptitudeProblem p : problems) {
            if (p != null && (p.getStatus() == null || "Completed".equalsIgnoreCase(p.getStatus().trim()))) {
                completedProblems.add(p);
            }
        }

        // 2. Prevent duplicate entries from inflating practice volume
        // Deduplicate by normalized (title + topic)
        Map<String, AptitudeProblem> uniqueMap = new LinkedHashMap<>();
        for (AptitudeProblem p : completedProblems) {
            String titleKey = p.getTitle() != null ? p.getTitle().trim().toLowerCase() : "";
            String topicKey = p.getTopic() != null ? p.getTopic().trim().toLowerCase() : "";
            String key = titleKey.isEmpty() ? (p.getId() != null ? p.getId() : UUID.randomUUID().toString()) : (titleKey + "::" + topicKey);
            if (!uniqueMap.containsKey(key)) {
                uniqueMap.put(key, p);
            }
        }

        Collection<AptitudeProblem> validProblems = uniqueMap.values();

        // 3. Partition problems into the 3 tracks
        List<AptitudeProblem> quantProblems = new ArrayList<>();
        List<AptitudeProblem> logicalProblems = new ArrayList<>();
        List<AptitudeProblem> verbalProblems = new ArrayList<>();

        for (AptitudeProblem p : validProblems) {
            String track = getTrackForTopic(p.getTopic());
            if ("Logical and Analytical Reasoning".equalsIgnoreCase(track)) {
                logicalProblems.add(p);
            } else if ("Verbal Ability".equalsIgnoreCase(track)) {
                verbalProblems.add(p);
            } else {
                quantProblems.add(p);
            }
        }

        // 4. Calculate individual track metrics
        Map<String, Object> quantStats = calculateTrackMetrics("Quantitative Aptitude", QUANT_TOPICS, quantProblems, TARGET_QUANT_VOLUME, legacyProgress);
        Map<String, Object> logicalStats = calculateTrackMetrics("Logical and Analytical Reasoning", LOGICAL_TOPICS, logicalProblems, TARGET_LOGICAL_VOLUME, legacyProgress);
        Map<String, Object> verbalStats = calculateTrackMetrics("Verbal Ability", VERBAL_TOPICS, verbalProblems, TARGET_VERBAL_VOLUME, legacyProgress);

        int quantScore = (Integer) quantStats.get("trackScore");
        int logicalScore = (Integer) logicalStats.get("trackScore");
        int verbalScore = (Integer) verbalStats.get("trackScore");

        // 5. Composite Aptitude Readiness Score (Quant 40%, Logical 35%, Verbal 25%)
        double finalAptitudeScoreRaw = (quantScore * WEIGHT_QUANT) + (logicalScore * WEIGHT_LOGICAL) + (verbalScore * WEIGHT_VERBAL);
        int finalAptitudeScore = (int) Math.round(Math.min(100.0, Math.max(0.0, finalAptitudeScoreRaw)));

        int totalSolvedAll = problems.size();
        int uniqueSolvedAll = validProblems.size();

        int totalLegacy = 0;
        for (int c : legacyProgress.values()) {
            if (c > 0) totalLegacy += c;
        }

        int totalEasy = 0, totalMedium = 0, totalHard = 0;
        for (AptitudeProblem p : validProblems) {
            String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
            if ("Easy".equalsIgnoreCase(diff)) totalEasy++;
            else if ("Hard".equalsIgnoreCase(diff)) totalHard++;
            else totalMedium++;
        }

        Set<String> activeTopics = new HashSet<>();
        for (AptitudeProblem p : validProblems) {
            if (p.getTopic() != null) activeTopics.add(toCanonicalTopic(p.getTopic()));
        }
        for (Map.Entry<String, Integer> e : legacyProgress.entrySet()) {
            if (e.getValue() != null && e.getValue() > 0) activeTopics.add(toCanonicalTopic(e.getKey()));
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("aptitudeScore", finalAptitudeScore);
        result.put("finalAptitudeScore", finalAptitudeScore);
        result.put("overallAptitudeScore", finalAptitudeScore);

        result.put("quantScore", quantScore);
        result.put("logicalScore", logicalScore);
        result.put("verbalScore", verbalScore);

        result.put("quantStats", quantStats);
        result.put("logicalStats", logicalStats);
        result.put("verbalStats", verbalStats);

        result.put("totalProblemsSolved", completedProblems.size() + totalLegacy);
        result.put("individualSaved", totalSolvedAll);
        result.put("individualCompleted", completedProblems.size());
        result.put("inProgressCount", Math.max(0, totalSolvedAll - completedProblems.size()));
        result.put("uniqueSolved", uniqueSolvedAll);
        result.put("topicsCovered", activeTopics.size());
        result.put("totalTopics", QUANT_TOPICS.size() + LOGICAL_TOPICS.size() + VERBAL_TOPICS.size());

        result.put("easyCount", totalEasy);
        result.put("mediumCount", totalMedium);
        result.put("hardCount", totalHard);

        result.put("formula", "Aptitude Score = (Quant Score × 0.40) + (Logical Score × 0.35) + (Verbal Score × 0.25)");
        result.put("explanation", "Separately measures Quantitative Aptitude (40%), Logical Reasoning (35%), and Verbal Ability (25%). Over-practicing in one track cannot compensate for missing practice in other tracks.");

        return result;
    }

    private Map<String, Object> calculateTrackMetrics(String trackName,
                                                     List<String> canonicalTopics,
                                                     List<AptitudeProblem> trackProblems,
                                                     int targetVolume,
                                                     Map<String, Integer> legacyProgress) {
        int totalEasy = 0;
        int totalMedium = 0;
        int totalHard = 0;

        Map<String, Integer> topicCounts = new LinkedHashMap<>();
        for (String t : canonicalTopics) {
            topicCounts.put(t, 0);
        }

        // Tally from unique problems
        for (AptitudeProblem p : trackProblems) {
            String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
            if ("Easy".equalsIgnoreCase(diff)) totalEasy++;
            else if ("Hard".equalsIgnoreCase(diff)) totalHard++;
            else totalMedium++;

            String canonicalTopic = toCanonicalTopic(p.getTopic());
            topicCounts.put(canonicalTopic, topicCounts.getOrDefault(canonicalTopic, 0) + 1);
        }

        // Include legacy counts
        for (Map.Entry<String, Integer> entry : legacyProgress.entrySet()) {
            if (entry.getValue() != null && entry.getValue() > 0) {
                String cTop = toCanonicalTopic(entry.getKey());
                if (canonicalTopics.contains(cTop)) {
                    topicCounts.put(cTop, topicCounts.getOrDefault(cTop, 0) + entry.getValue());
                }
            }
        }

        // 1. Topic Coverage within Track (40% Weight)
        double totalCoverageCredit = 0.0;
        List<String> coveredTopics = new ArrayList<>();
        List<String> partialTopics = new ArrayList<>();
        List<String> uncoveredTopics = new ArrayList<>();

        for (String t : canonicalTopics) {
            int count = topicCounts.getOrDefault(t, 0);
            double credit = Math.min(1.0, (double) count / targetPerTopic);
            totalCoverageCredit += credit;

            if (count >= targetPerTopic) {
                coveredTopics.add(t);
            } else if (count > 0) {
                partialTopics.add(t);
            } else {
                uncoveredTopics.add(t);
            }
        }

        double rawCoverageScore = canonicalTopics.isEmpty() ? 0.0 : (totalCoverageCredit / canonicalTopics.size()) * 100.0;
        double topicCoverageScore = Math.min(100.0, Math.max(0.0, rawCoverageScore));

        // 2. Difficulty Balance within Track (30% Weight)
        // 25% Easy, 50% Medium, 25% Hard
        int targetEasy = Math.max(1, (int) Math.round(targetVolume * 0.25));
        int targetMedium = Math.max(1, (int) Math.round(targetVolume * 0.50));
        int targetHard = Math.max(1, (int) Math.round(targetVolume * 0.25));

        double progEasy = Math.min(1.0, (double) totalEasy / targetEasy);
        double progMedium = Math.min(1.0, (double) totalMedium / targetMedium);
        double progHard = Math.min(1.0, (double) totalHard / targetHard);

        double foundationMultiplier = 0.20 + 0.80 * ((progEasy + progMedium) / 2.0);
        double rawDifficultyScore = (0.25 * progEasy + 0.50 * progMedium + 0.25 * progHard * foundationMultiplier) * 100.0;
        double difficultyBalanceScore = Math.min(100.0, Math.max(0.0, rawDifficultyScore));

        // 3. Problem Volume within Track (30% Weight)
        int uniqueCount = trackProblems.size();
        double rawVolumeScore = ((double) uniqueCount / targetVolume) * 100.0;
        double problemVolumeScore = Math.min(100.0, Math.max(0.0, rawVolumeScore));

        // Track Score (0 - 100)
        double trackScoreRaw = (topicCoverageScore * 0.40) + (difficultyBalanceScore * 0.30) + (problemVolumeScore * 0.30);
        int trackScore = (int) Math.round(Math.min(100.0, Math.max(0.0, trackScoreRaw)));

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("trackName", trackName);
        map.put("trackScore", trackScore);
        map.put("topicCoverageScore", Math.round(topicCoverageScore * 10.0) / 10.0);
        map.put("difficultyBalanceScore", Math.round(difficultyBalanceScore * 10.0) / 10.0);
        map.put("problemVolumeScore", Math.round(problemVolumeScore * 10.0) / 10.0);

        map.put("totalTopics", canonicalTopics.size());
        map.put("coveredCount", coveredTopics.size());
        map.put("partialCount", partialTopics.size());
        map.put("uncoveredCount", uncoveredTopics.size());

        map.put("coveredTopics", coveredTopics);
        map.put("partialTopics", partialTopics);
        map.put("uncoveredTopics", uncoveredTopics);
        map.put("topicCounts", topicCounts);

        map.put("easyCount", totalEasy);
        map.put("mediumCount", totalMedium);
        map.put("hardCount", totalHard);
        map.put("uniqueCount", uniqueCount);
        map.put("targetVolume", targetVolume);
        map.put("targetPerTopic", targetPerTopic);

        return map;
    }
}
