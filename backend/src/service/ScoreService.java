package service;

import model.AptitudeProblem;
import model.DSAProblem;
import model.QuizAttempt;
import repository.AptitudeProblemRepository;
import repository.DSARepository;
import repository.ProgressRepository;
import repository.QuizRepository;

import java.util.*;

public class ScoreService {
    private final DSARepository dsaRepository;
    private final ProgressRepository progressRepository;
    private final QuizRepository quizRepository;
    private final CoreSubjectService coreSubjectService;
    private final AptitudeService aptitudeService;
    private final AptitudeProblemRepository aptitudeProblemRepository;
    private final DSAScoringService dsaScoringService;
    private final AptitudeScoringService aptitudeScoringService;
    private StreakService streakService;

    public ScoreService(DSARepository dsaRepository,
                        ProgressRepository progressRepository,
                        QuizRepository quizRepository,
                        CoreSubjectService coreSubjectService,
                        AptitudeService aptitudeService,
                        AptitudeProblemRepository aptitudeProblemRepository) {
        this(dsaRepository, progressRepository, quizRepository, coreSubjectService, aptitudeService, aptitudeProblemRepository, new DSAScoringService(), new AptitudeScoringService());
    }

    public ScoreService(DSARepository dsaRepository,
                        ProgressRepository progressRepository,
                        QuizRepository quizRepository,
                        CoreSubjectService coreSubjectService,
                        AptitudeService aptitudeService,
                        AptitudeProblemRepository aptitudeProblemRepository,
                        DSAScoringService dsaScoringService) {
        this(dsaRepository, progressRepository, quizRepository, coreSubjectService, aptitudeService, aptitudeProblemRepository, dsaScoringService, new AptitudeScoringService());
    }

    public ScoreService(DSARepository dsaRepository,
                        ProgressRepository progressRepository,
                        QuizRepository quizRepository,
                        CoreSubjectService coreSubjectService,
                        AptitudeService aptitudeService,
                        AptitudeProblemRepository aptitudeProblemRepository,
                        DSAScoringService dsaScoringService,
                        AptitudeScoringService aptitudeScoringService) {
        this.dsaRepository = dsaRepository;
        this.progressRepository = progressRepository;
        this.quizRepository = quizRepository;
        this.coreSubjectService = coreSubjectService;
        this.aptitudeService = aptitudeService;
        this.aptitudeProblemRepository = aptitudeProblemRepository;
        this.dsaScoringService = dsaScoringService != null ? dsaScoringService : new DSAScoringService();
        this.aptitudeScoringService = aptitudeScoringService != null ? aptitudeScoringService : new AptitudeScoringService();
    }

    public void setStreakService(StreakService streakService) {
        this.streakService = streakService;
    }

    public DSAScoringService getDsaScoringService() {
        return dsaScoringService;
    }

    public AptitudeScoringService getAptitudeScoringService() {
        return aptitudeScoringService;
    }

    public Map<String, Object> calculateUserScores(String userId) {
        return calculateUserScores(userId, null);
    }

    public Map<String, Object> calculateUserScores(String userId, String clientToday) {
        // 1. Balanced DSA Readiness Calculation (3 dimensions: Topic Coverage, Difficulty Balance, Problem Volume)
        List<DSAProblem> dsaProblems = dsaRepository.findByUserId(userId);
        Map<String, Object> dsaScoringResult = dsaScoringService.calculateScore(dsaProblems);
        int dsaScore = (Integer) dsaScoringResult.get("finalDsaScore");

        // 2. Quiz Performance & Analytics (contributes directly to Core CS & Aptitude readiness)
        List<QuizAttempt> attempts = quizRepository.getAttemptsByUser(userId);
        Map<String, Object> quizStats = QuizService.computeQuizAnalytics(attempts, coreSubjectService);

        int coreCsQuizAttempts = ((Number) quizStats.getOrDefault("coreCsAttempts", 0)).intValue();
        int coreCsQuizTotal = ((Number) quizStats.getOrDefault("coreCsQuestionsAttempted", 0)).intValue();
        int avgCoreCsQuizPercent = ((Number) quizStats.getOrDefault("coreCsAverageScore", 0)).intValue();

        int aptQuizAttempts = ((Number) quizStats.getOrDefault("aptitudeAttempts", 0)).intValue();
        int aptQuizTotal = ((Number) quizStats.getOrDefault("aptitudeQuestionsAttempted", 0)).intValue();
        int avgAptQuizPercent = ((Number) quizStats.getOrDefault("aptitudeAverageScore", 0)).intValue();

        // 3. Core CS Readiness Score:
        // Combines curriculum topic completion (70%) + verified Core CS quiz performance (30%)
        int totalCoreTopics = coreSubjectService.getTotalTopicCount();
        int completedCoreTopics = progressRepository.getCompletedCoreTopics(userId).size();
        double topicCoveragePercent = totalCoreTopics > 0
                ? Math.min(100.0, ((double) completedCoreTopics / totalCoreTopics) * 100.0)
                : 0.0;
        double coreQuizVolumeFactor = Math.min(1.0, (double) coreCsQuizTotal / 10.0);
        double coreQuizEffective = avgCoreCsQuizPercent * coreQuizVolumeFactor;
        int coreCsScore = (int) Math.round(Math.min(100.0, (topicCoveragePercent * 0.70) + (coreQuizEffective * 0.30)));

        // 4. Balanced 3-Track Aptitude Readiness Calculation (Quantitative 40%, Logical 35%, Verbal 25%) + Quiz Mastery blend
        List<AptitudeProblem> aptProblems = aptitudeProblemRepository != null
                ? aptitudeProblemRepository.findByUserId(userId)
                : Collections.emptyList();
        Map<String, Integer> aptMap = progressRepository.getAptitudeProgress(userId);

        Map<String, Object> aptScoringResult = aptitudeScoringService.calculateScore(aptProblems, aptMap);
        int rawAptitudeScore = (Integer) aptScoringResult.get("finalAptitudeScore");
        int quantScore = (Integer) aptScoringResult.get("quantScore");
        int logicalScore = (Integer) aptScoringResult.get("logicalScore");
        int verbalScore = (Integer) aptScoringResult.get("verbalScore");

        double aptQuizEffective = aptQuizTotal > 0 ? avgAptQuizPercent * Math.min(1.0, (double) aptQuizTotal / 10.0) : 0.0;
        int aptitudeScore = aptQuizAttempts > 0
                ? (int) Math.round(Math.min(100.0, (rawAptitudeScore * 0.85) + (aptQuizEffective * 0.15)))
                : rawAptitudeScore;

        // 5. Overall Placement Readiness Score
        // Weighting: DSA: 40%, Core CS: 35%, Aptitude: 25%
        int overallReadiness = (int) Math.round((dsaScore * 0.40) + (coreCsScore * 0.35) + (aptitudeScore * 0.25));
        overallReadiness = Math.min(100, Math.max(0, overallReadiness));

        // Strong and Weak Areas
        List<String> strongAreas = new ArrayList<>();
        List<String> weakAreas = new ArrayList<>();

        int categoriesCovered = (Integer) dsaScoringResult.getOrDefault("categoriesCovered", 0);
        int totalDsaCategories = (Integer) dsaScoringResult.getOrDefault("totalCategories", DSAScoringService.CANONICAL_CATEGORIES.size());
        if (dsaScore >= 50) {
            strongAreas.add("DSA Problem Solving (" + dsaScore + "% Readiness)");
        } else {
            weakAreas.add("DSA Practice (" + dsaScore + "% Readiness — " + Math.max(0, totalDsaCategories - categoriesCovered) + " topics pending)");
        }

        if (coreCsScore >= 50) {
            strongAreas.add("Core CS Fundamentals (" + coreCsScore + "% Readiness)");
        } else {
            String quizNote = coreCsQuizAttempts > 0 ? ", Quiz Avg " + avgCoreCsQuizPercent + "%" : ", take quizzes to verify";
            weakAreas.add("Core CS Theory (" + (totalCoreTopics - completedCoreTopics) + " topics pending" + quizNote + ")");
        }

        if (coreCsQuizAttempts > 0 && avgCoreCsQuizPercent < 60) {
            weakAreas.add("Core CS Quiz Accuracy (" + avgCoreCsQuizPercent + "% avg — revise missed topics)");
        } else if (coreCsQuizAttempts > 0 && avgCoreCsQuizPercent >= 75) {
            strongAreas.add("Core CS Quiz Performance (" + avgCoreCsQuizPercent + "% Accuracy)");
        }

        if (quantScore >= 50) strongAreas.add("Quantitative Aptitude (" + quantScore + "% Readiness)");
        else weakAreas.add("Quantitative Aptitude (" + quantScore + "% Readiness)");

        if (logicalScore >= 50) strongAreas.add("Logical Reasoning (" + logicalScore + "% Readiness)");
        else weakAreas.add("Logical Reasoning (" + logicalScore + "% Readiness)");

        if (verbalScore >= 50) strongAreas.add("Verbal Ability (" + verbalScore + "% Readiness)");
        else weakAreas.add("Verbal Ability (" + verbalScore + "% Readiness)");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("overallReadiness", overallReadiness);
        result.put("dsaScore", dsaScore);
        result.put("coreCsScore", coreCsScore);
        result.put("aptitudeScore", aptitudeScore);
        result.put("quantScore", quantScore);
        result.put("logicalScore", logicalScore);
        result.put("verbalScore", verbalScore);

        result.put("dsaStats", dsaScoringResult);
        result.put("dsaBreakdown", dsaScoringResult);

        Map<String, Object> coreStats = new HashMap<>();
        coreStats.put("totalTopics", totalCoreTopics);
        coreStats.put("totalSubjects", coreSubjectService.getSubjects().size());
        coreStats.put("completedTopics", completedCoreTopics);
        coreStats.put("remainingTopics", totalCoreTopics - completedCoreTopics);
        coreStats.put("topicCoveragePercent", (int) Math.round(topicCoveragePercent));
        coreStats.put("quizContributionScore", (int) Math.round(coreQuizEffective));
        result.put("coreStats", coreStats);

        result.put("aptitudeStats", aptScoringResult);
        result.put("aptitudeBreakdown", aptScoringResult);
        result.put("quizStats", quizStats);

        result.put("strongAreas", strongAreas);
        result.put("weakAreas", weakAreas);

        if (streakService != null) {
            Map<String, Object> streak = streakService.getStreakInfo(userId, clientToday);
            result.put("streak", streak);
        }

        return result;
    }
}
