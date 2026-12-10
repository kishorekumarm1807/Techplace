package service;

import model.DSAProblem;

import java.util.*;

/**
 * Deterministic, balanced DSA/Coding Readiness Scoring Engine.
 *
 * Evaluates DSA readiness across 3 normalized dimensions:
 * 1. Category Coverage (35%): Breadth across the 32 standardized main DSA categories.
 * 2. Difficulty Balance (35%): Demonstrated proficiency across Easy (25%), Medium (50%), Hard (25%),
 *    with foundational Easy+Medium gating so Hard-only grinding cannot inflate readiness.
 * 3. Problem Volume (30%): Unique solved problems normalized against placement target (default 60).
 *
 * Formula:
 * DSA Score = (Category Coverage × 0.35) + (Difficulty Balance × 0.35) + (Problem Volume × 0.30)
 */
public class DSAScoringService {

    public static final int DEFAULT_TARGET_VOLUME = 60;
    public static final double DEFAULT_EASY_RATIO = 0.25;
    public static final double DEFAULT_MEDIUM_RATIO = 0.50;
    public static final double DEFAULT_HARD_RATIO = 0.25;

    public static final double WEIGHT_COVERAGE = 0.35;
    public static final double WEIGHT_DIFFICULTY = 0.35;
    public static final double WEIGHT_VOLUME = 0.30;

    private int targetProblemVolume = DEFAULT_TARGET_VOLUME;
    private final DSACurriculumService curriculumService = new DSACurriculumService();

    public static final List<String> CANONICAL_CATEGORIES =
            Collections.unmodifiableList(new DSACurriculumService().getCanonicalCategories());

    public DSAScoringService() {
        this(DEFAULT_TARGET_VOLUME);
    }

    public DSAScoringService(int targetProblemVolume) {
        this.targetProblemVolume = Math.max(1, targetProblemVolume);
    }

    public DSAScoringService(int targetProblemVolume, int unusedTargetPerTopic) {
        this(targetProblemVolume);
    }

    public int getTargetProblemVolume() {
        return targetProblemVolume;
    }

    public void setTargetProblemVolume(int targetProblemVolume) {
        this.targetProblemVolume = Math.max(1, targetProblemVolume);
    }

    public static String toCanonicalCategory(String category) {
        return DSACurriculumService.toCanonicalCategory(category);
    }

    private int getDifficultyRank(String difficulty) {
        if ("Hard".equalsIgnoreCase(difficulty)) return 3;
        if ("Medium".equalsIgnoreCase(difficulty)) return 2;
        return 1;
    }

    public Map<String, Object> calculateScore(List<DSAProblem> problems) {
        if (problems == null) {
            problems = Collections.emptyList();
        }

        // 1. Filter completed problems only
        List<DSAProblem> completed = new ArrayList<>();
        for (DSAProblem p : problems) {
            if (p != null && (p.getStatus() == null || "Completed".equalsIgnoreCase(p.getStatus().trim()))) {
                completed.add(p);
            }
        }

        // 2. Deduplicate by normalized problem title, keeping higher difficulty / latest timestamp
        Map<String, DSAProblem> uniqueMap = new LinkedHashMap<>();
        for (DSAProblem p : completed) {
            String nameKey = DSACurriculumService.normalizeTitle(p.getName());
            if (nameKey.isEmpty()) {
                nameKey = p.getId() != null ? p.getId() : UUID.randomUUID().toString();
            }

            if (uniqueMap.containsKey(nameKey)) {
                DSAProblem existing = uniqueMap.get(nameKey);
                int existingRank = getDifficultyRank(existing.getDifficulty());
                int currentRank = getDifficultyRank(p.getDifficulty());
                if (currentRank > existingRank || (currentRank == existingRank && p.getSolvedAt() > existing.getSolvedAt())) {
                    uniqueMap.put(nameKey, p);
                }
            } else {
                uniqueMap.put(nameKey, p);
            }
        }

        Collection<DSAProblem> validProblems = uniqueMap.values();
        int uniqueCount = validProblems.size();

        // 3. Tally difficulties and main canonical categories only
        int totalEasy = 0;
        int totalMedium = 0;
        int totalHard = 0;

        Map<String, Integer> categoryCounts = new LinkedHashMap<>();
        for (String cat : CANONICAL_CATEGORIES) {
            categoryCounts.put(cat, 0);
        }

        for (DSAProblem p : validProblems) {
            String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
            if ("Easy".equalsIgnoreCase(diff)) totalEasy++;
            else if ("Hard".equalsIgnoreCase(diff)) totalHard++;
            else totalMedium++;

            String canonical = toCanonicalCategory(p.getCategory());
            categoryCounts.put(canonical, categoryCounts.getOrDefault(canonical, 0) + 1);
        }

        // -------------------------------------------------------------
        // Dimension 1: Category Coverage (35% Weight)
        // Breadth across all 32 main DSA categories
        // -------------------------------------------------------------
        List<String> topicsCovered = new ArrayList<>();
        List<String> topicsNotCovered = new ArrayList<>();
        Map<String, Object> categoryDetails = new LinkedHashMap<>();

        for (DSACurriculumService.TopicSpec spec : curriculumService.getTopics()) {
            String cat = spec.category;
            int count = categoryCounts.getOrDefault(cat, 0);
            boolean practiced = count > 0;

            Map<String, Object> detail = new LinkedHashMap<>();
            detail.put("category", cat);
            detail.put("tier", spec.tier);
            detail.put("count", count);
            detail.put("practiced", practiced);
            categoryDetails.put(cat, detail);

            if (practiced) topicsCovered.add(cat);
            else topicsNotCovered.add(cat);
        }

        double rawCoverageScore = ((double) topicsCovered.size() / Math.max(1, CANONICAL_CATEGORIES.size())) * 100.0;
        double topicCoverageScore = Math.min(100.0, Math.max(0.0, rawCoverageScore));

        // -------------------------------------------------------------
        // Dimension 2: Difficulty Balance (35% Weight)
        // Benchmark distribution: Easy 25%, Medium 50%, Hard 25%
        // -------------------------------------------------------------
        int targetEasy = (int) Math.round(targetProblemVolume * DEFAULT_EASY_RATIO);
        int targetMedium = (int) Math.round(targetProblemVolume * DEFAULT_MEDIUM_RATIO);
        int targetHard = (int) Math.round(targetProblemVolume * DEFAULT_HARD_RATIO);

        double progEasy = Math.min(1.0, (double) totalEasy / Math.max(1, targetEasy));
        double progMedium = Math.min(1.0, (double) totalMedium / Math.max(1, targetMedium));
        double progHard = Math.min(1.0, (double) totalHard / Math.max(1, targetHard));

        double foundationMultiplier = 0.20 + 0.80 * ((progEasy + progMedium) / 2.0);
        double rawDifficultyScore = (0.25 * progEasy + 0.50 * progMedium + 0.25 * progHard * foundationMultiplier) * 100.0;
        double difficultyBalanceScore = Math.min(100.0, Math.max(0.0, rawDifficultyScore));

        // -------------------------------------------------------------
        // Dimension 3: Problem Volume (30% Weight)
        // Normalized against configurable target volume (e.g. 60 problems)
        // -------------------------------------------------------------
        double rawVolumeScore = ((double) uniqueCount / targetProblemVolume) * 100.0;
        double problemVolumeScore = Math.min(100.0, Math.max(0.0, rawVolumeScore));

        // -------------------------------------------------------------
        // Final Composite DSA Readiness Score (0 - 100)
        // -------------------------------------------------------------
        double finalScoreRaw = (topicCoverageScore * WEIGHT_COVERAGE) +
                               (difficultyBalanceScore * WEIGHT_DIFFICULTY) +
                               (problemVolumeScore * WEIGHT_VOLUME);
        int finalDsaScore = (int) Math.round(Math.min(100.0, Math.max(0.0, finalScoreRaw)));

        double roundedCoverage = Math.round(topicCoverageScore * 10.0) / 10.0;
        double roundedDifficulty = Math.round(difficultyBalanceScore * 10.0) / 10.0;
        double roundedVolume = Math.round(problemVolumeScore * 10.0) / 10.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("dsaScore", finalDsaScore);
        result.put("finalDsaScore", finalDsaScore);
        result.put("topicCoverageScore", roundedCoverage);
        result.put("difficultyBalanceScore", roundedDifficulty);
        result.put("problemVolumeScore", roundedVolume);

        result.put("totalSolved", completed.size());
        result.put("uniqueSolved", uniqueCount);
        result.put("completedCount", completed.size());
        result.put("inProgressCount", Math.max(0, (problems != null ? problems.size() : 0) - completed.size()));
        result.put("easyCount", totalEasy);
        result.put("mediumCount", totalMedium);
        result.put("hardCount", totalHard);

        result.put("targetBenchmark", targetProblemVolume);
        result.put("targetEasy", targetEasy);
        result.put("targetMedium", targetMedium);
        result.put("targetHard", targetHard);

        result.put("totalCategories", CANONICAL_CATEGORIES.size());
        result.put("categoriesCovered", topicsCovered.size());
        result.put("categoriesCoveredCount", topicsCovered.size());
        result.put("categoriesUncoveredCount", topicsNotCovered.size());

        result.put("topicsCovered", topicsCovered);
        result.put("topicsNotCovered", topicsNotCovered);
        result.put("categoryCounts", categoryCounts);
        result.put("categoryDetails", categoryDetails);

        result.put("formula", "DSA Score = (Category Coverage × 0.35) + (Difficulty Balance × 0.35) + (Problem Volume × 0.30)");
        result.put("explanation", "Balanced evaluation across 3 dimensions: Category Coverage (35% across " + CANONICAL_CATEGORIES.size() + " main categories), Difficulty Balance (35%: 25% Easy, 50% Med, 25% Hard), and Practice Volume (30%).");

        return result;
    }
}
