package service;

import model.CoreSubject;
import model.CoreTopic;
import model.QuizAttempt;
import model.QuizQuestion;
import repository.ProgressRepository;
import repository.QuizRepository;
import service.quizbank.AptitudeQuestionBank;
import service.quizbank.QuizBankHelper;
import util.SimpleJson;

import java.util.*;

public class QuizService {
    private static final int DEFAULT_EASY_COUNT = 12;
    private static final int DEFAULT_MEDIUM_COUNT = 12;
    private static final int DEFAULT_HARD_COUNT = 10;
    private static final int DEFAULT_MIXED_COUNT = 15;
    private static final int MAX_SESSION_SIZE = 50;
    private static final int MIN_QUESTIONS_FOR_AUTO_TOPIC_COMPLETION = 5;
    private static final int PASS_THRESHOLD_PERCENT = 70;

    private final QuizRepository quizRepository;
    private CoreSubjectService coreSubjectService;
    private ProgressRepository progressRepository;
    private StreakService streakService;

    private static final Map<String, List<String>> LEGACY_APT_MAP = Map.of(
            "apt_numbers", List.of("Numbers", "Divisibility", "HCF and LCM"),
            "apt_time_work", List.of("Time and Work", "Pipes and Cisterns"),
            "apt_profit_loss", List.of("Percentage", "Profit and Loss", "Simple Interest", "Compound Interest"),
            "apt_speed_dist", List.of("Time, Speed and Distance", "Boats and Streams")
    );

    public QuizService(QuizRepository quizRepository) {
        this(quizRepository, null, null);
    }

    public QuizService(QuizRepository quizRepository, CoreSubjectService coreSubjectService, ProgressRepository progressRepository) {
        this.quizRepository = quizRepository;
        this.coreSubjectService = coreSubjectService;
        this.progressRepository = progressRepository;
        syncQuestionPool();
    }

    public void setStreakService(StreakService streakService) {
        this.streakService = streakService;
    }

    public void setCoreSubjectService(CoreSubjectService coreSubjectService) {
        this.coreSubjectService = coreSubjectService;
    }

    public void setProgressRepository(ProgressRepository progressRepository) {
        this.progressRepository = progressRepository;
    }

    public void syncQuestionPool() {
        List<QuizQuestion> pool = new ArrayList<>();
        pool.addAll(QuizBankHelper.buildAllCoreQuestions());
        pool.addAll(AptitudeQuestionBank.buildAllAptitudeQuestions());
        quizRepository.addQuestions(pool);
    }

    public Map<String, Object> getQuizMetadata(String userId) {
        List<QuizQuestion> allQuestions = quizRepository.getAllQuestions();
        Set<String> completedTopics = (progressRepository != null && userId != null)
                ? progressRepository.getCompletedCoreTopics(userId)
                : Collections.emptySet();

        // Count questions by topicId and difficulty
        Map<String, Map<String, Integer>> countsByTopic = new HashMap<>();
        int totalCoreQuestions = 0;
        int totalAptQuestions = 0;
        for (QuizQuestion q : allQuestions) {
            if ("aptitude".equalsIgnoreCase(q.getSubjectOrType())) {
                totalAptQuestions++;
            } else {
                totalCoreQuestions++;
            }
            String tid = q.getTopicId() != null ? q.getTopicId() : "";
            String diff = QuizQuestion.normalizeDifficulty(q.getDifficulty());
            Map<String, Integer> c = countsByTopic.computeIfAbsent(tid, k -> new HashMap<>());
            c.put("total", c.getOrDefault("total", 0) + 1);
            c.put(diff, c.getOrDefault(diff, 0) + 1);
        }

        List<Map<String, Object>> subjectList = new ArrayList<>();
        if (coreSubjectService != null) {
            for (CoreSubject sub : coreSubjectService.getSubjects()) {
                Map<String, Object> subMap = new LinkedHashMap<>();
                subMap.put("id", sub.getId());
                subMap.put("name", sub.getName());
                subMap.put("description", sub.getDescription());

                int subjectQuestionCount = 0;
                int easyCount = 0;
                int mediumCount = 0;
                int hardCount = 0;
                int completedCount = 0;

                List<Map<String, Object>> topicList = new ArrayList<>();
                for (CoreTopic t : sub.getTopics()) {
                    Map<String, Integer> tc = countsByTopic.getOrDefault(t.getId(), Collections.emptyMap());
                    int qTotal = tc.getOrDefault("total", 0);
                    int qEasy = tc.getOrDefault("Easy", 0);
                    int qMed = tc.getOrDefault("Medium", 0);
                    int qHard = tc.getOrDefault("Hard", 0);
                    boolean isCompleted = completedTopics.contains(t.getId());
                    if (isCompleted) completedCount++;

                    subjectQuestionCount += qTotal;
                    easyCount += qEasy;
                    mediumCount += qMed;
                    hardCount += qHard;

                    Map<String, Object> tMap = new LinkedHashMap<>();
                    tMap.put("id", t.getId());
                    tMap.put("name", t.getName());
                    tMap.put("description", t.getDescription());
                    tMap.put("completed", isCompleted);
                    tMap.put("questionCount", qTotal);
                    tMap.put("easyCount", qEasy);
                    tMap.put("mediumCount", qMed);
                    tMap.put("hardCount", qHard);
                    topicList.add(tMap);
                }

                subMap.put("topics", topicList);
                subMap.put("totalTopics", sub.getTopics().size());
                subMap.put("completedTopics", completedCount);
                subMap.put("questionCount", subjectQuestionCount);
                subMap.put("easyCount", easyCount);
                subMap.put("mediumCount", mediumCount);
                subMap.put("hardCount", hardCount);
                subjectList.add(subMap);
            }
        }

        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("subjects", subjectList);
        meta.put("totalSubjects", subjectList.size());
        meta.put("totalCoreQuestions", totalCoreQuestions);
        meta.put("totalAptitudeQuestions", totalAptQuestions);
        meta.put("passThresholdPercent", PASS_THRESHOLD_PERCENT);
        meta.put("minQuestionsForCompletion", MIN_QUESTIONS_FOR_AUTO_TOPIC_COMPLETION);
        Map<String, Integer> modeDefaults = new LinkedHashMap<>();
        modeDefaults.put("Easy", DEFAULT_EASY_COUNT);
        modeDefaults.put("Medium", DEFAULT_MEDIUM_COUNT);
        modeDefaults.put("Hard", DEFAULT_HARD_COUNT);
        modeDefaults.put("Mixed", DEFAULT_MIXED_COUNT);
        meta.put("modeDefaults", modeDefaults);
        if (userId != null) {
            meta.put("analytics", getUserQuizAnalytics(userId));
        }
        return meta;
    }

    public static String normalizeQuizMode(String rawMode) {
        if (rawMode == null || rawMode.isBlank()) return "Mixed";
        String lower = rawMode.trim().toLowerCase();
        if ("easy".equals(lower)) return "Easy";
        if ("medium".equals(lower)) return "Medium";
        if ("hard".equals(lower)) return "Hard";
        return "Mixed";
    }

    public static int defaultCountForMode(String normalizedMode) {
        if ("Easy".equals(normalizedMode)) return DEFAULT_EASY_COUNT;
        if ("Medium".equals(normalizedMode)) return DEFAULT_MEDIUM_COUNT;
        if ("Hard".equals(normalizedMode)) return DEFAULT_HARD_COUNT;
        return DEFAULT_MIXED_COUNT;
    }

    public List<Map<String, Object>> generateQuizSession(String topicOrType) {
        return generateQuizSession(topicOrType, "Mixed", defaultCountForMode("Mixed"));
    }

    public List<Map<String, Object>> generateQuizSession(String topicOrSubject, String difficulty, int requestedCount) {
        Map<String, Object> details = generateQuizSessionDetails(topicOrSubject, difficulty, requestedCount > 0 ? requestedCount : null);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> qs = (List<Map<String, Object>>) details.get("questions");
        return qs;
    }

    public Map<String, Object> generateQuizSessionDetails(String topicOrSubject, String difficultyMode, Integer requestedCount) {
        String key = (topicOrSubject == null || topicOrSubject.isBlank()) ? "core_cs" : topicOrSubject.trim();
        String mode = normalizeQuizMode(difficultyMode);

        // Deduplicate candidates by ID while preserving question bank contents
        List<QuizQuestion> rawCandidates = resolveCandidateQuestions(key);
        Map<String, QuizQuestion> uniqueById = new LinkedHashMap<>();
        for (QuizQuestion q : rawCandidates) {
            if (q != null && q.getId() != null) {
                uniqueById.putIfAbsent(q.getId(), q);
            }
        }
        List<QuizQuestion> bankCandidates = new ArrayList<>(uniqueById.values());
        int bankTotalAvailable = bankCandidates.size();

        List<QuizQuestion> selected;
        int modeAvailableCount;

        if (!"Mixed".equals(mode)) {
            List<QuizQuestion> filtered = new ArrayList<>();
            for (QuizQuestion q : bankCandidates) {
                if (mode.equalsIgnoreCase(q.getDifficulty())) {
                    filtered.add(q);
                }
            }
            modeAvailableCount = filtered.size();
            int targetCount = computeEffectiveCount(mode, modeAvailableCount, requestedCount);
            Collections.shuffle(filtered);
            selected = new ArrayList<>(filtered.subList(0, targetCount));
        } else {
            modeAvailableCount = bankTotalAvailable;
            int targetCount = computeEffectiveCount("Mixed", modeAvailableCount, requestedCount);
            selected = selectStratifiedMixedQuestions(bankCandidates, targetCount);
        }

        Map<String, Integer> sessionDiffBreakdown = new LinkedHashMap<>();
        sessionDiffBreakdown.put("Easy", 0);
        sessionDiffBreakdown.put("Medium", 0);
        sessionDiffBreakdown.put("Hard", 0);

        List<Map<String, Object>> sessionQuestions = new ArrayList<>();
        for (QuizQuestion q : selected) {
            String nd = QuizQuestion.normalizeDifficulty(q.getDifficulty());
            sessionDiffBreakdown.put(nd, sessionDiffBreakdown.getOrDefault(nd, 0) + 1);
            sessionQuestions.add(q.toMap(false)); // Never expose answer before user submits
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("topic", key);
        result.put("mode", mode);
        result.put("difficulty", "Mixed".equals(mode) ? "ALL" : mode);
        result.put("bankTotalAvailable", bankTotalAvailable);
        result.put("modeAvailableCount", modeAvailableCount);
        result.put("count", sessionQuestions.size());
        result.put("difficultyBreakdown", sessionDiffBreakdown);
        result.put("questions", sessionQuestions);
        return result;
    }

    private int computeEffectiveCount(String mode, int availableCount, Integer requestedCount) {
        if (availableCount <= 0) return 0;
        int desired = (requestedCount != null && requestedCount > 0)
                ? Math.min(requestedCount, MAX_SESSION_SIZE)
                : defaultCountForMode(mode);
        return Math.min(desired, availableCount);
    }

    /**
     * Select a balanced combination of Easy (~40%), Medium (~40%), and Hard (~20%) questions
     * when multiple difficulty levels exist, with no duplicates and randomized order.
     */
    private List<QuizQuestion> selectStratifiedMixedQuestions(List<QuizQuestion> bankCandidates, int targetCount) {
        if (targetCount <= 0 || bankCandidates.isEmpty()) return Collections.emptyList();

        List<QuizQuestion> easyPool = new ArrayList<>();
        List<QuizQuestion> medPool = new ArrayList<>();
        List<QuizQuestion> hardPool = new ArrayList<>();

        for (QuizQuestion q : bankCandidates) {
            String nd = QuizQuestion.normalizeDifficulty(q.getDifficulty());
            if ("Easy".equals(nd)) easyPool.add(q);
            else if ("Hard".equals(nd)) hardPool.add(q);
            else medPool.add(q);
        }

        Collections.shuffle(easyPool);
        Collections.shuffle(medPool);
        Collections.shuffle(hardPool);

        int desiredEasy = Math.min(easyPool.size(), (int) Math.round(targetCount * 0.40));
        int desiredHard = Math.min(hardPool.size(), Math.max(hardPool.isEmpty() ? 0 : 1, (int) Math.floor(targetCount * 0.20)));
        if (targetCount < 3 && desiredEasy + desiredHard > targetCount) {
            desiredHard = Math.max(0, targetCount - desiredEasy);
        }
        int desiredMed = Math.min(medPool.size(), Math.max(0, targetCount - desiredEasy - desiredHard));

        // Guarantee at least 1 from each available difficulty when targetCount >= 3
        if (targetCount >= 3) {
            if (!easyPool.isEmpty() && desiredEasy == 0) desiredEasy = 1;
            if (!medPool.isEmpty() && desiredMed == 0) desiredMed = 1;
            if (!hardPool.isEmpty() && desiredHard == 0) desiredHard = 1;
            while (desiredEasy + desiredMed + desiredHard > targetCount) {
                if (desiredEasy >= desiredMed && desiredEasy > 1) desiredEasy--;
                else if (desiredMed > 1) desiredMed--;
                else if (desiredHard > 1) desiredHard--;
                else break;
            }
        }

        List<QuizQuestion> chosen = new ArrayList<>(targetCount);
        Set<String> pickedIds = new HashSet<>();

        addFromPool(chosen, pickedIds, easyPool, desiredEasy);
        addFromPool(chosen, pickedIds, medPool, desiredMed);
        addFromPool(chosen, pickedIds, hardPool, desiredHard);

        // Fill any remaining deficit from unused questions balanced across pools
        if (chosen.size() < targetCount) {
            List<QuizQuestion> leftovers = new ArrayList<>();
            for (QuizQuestion q : medPool) if (!pickedIds.contains(q.getId())) leftovers.add(q);
            for (QuizQuestion q : easyPool) if (!pickedIds.contains(q.getId())) leftovers.add(q);
            for (QuizQuestion q : hardPool) if (!pickedIds.contains(q.getId())) leftovers.add(q);
            Collections.shuffle(leftovers);
            addFromPool(chosen, pickedIds, leftovers, targetCount - chosen.size());
        }

        Collections.shuffle(chosen);
        return chosen;
    }

    private void addFromPool(List<QuizQuestion> target, Set<String> pickedIds, List<QuizQuestion> source, int count) {
        int added = 0;
        for (QuizQuestion q : source) {
            if (added >= count) break;
            if (pickedIds.add(q.getId())) {
                target.add(q);
                added++;
            }
        }
    }

    private List<QuizQuestion> resolveCandidateQuestions(String key) {
        if ("core_cs".equalsIgnoreCase(key) || "aptitude".equalsIgnoreCase(key)) {
            return quizRepository.getQuestionsByType(key);
        }

        // Legacy aptitude shortcut groups
        if (LEGACY_APT_MAP.containsKey(key.toLowerCase())) {
            List<String> aptTopics = LEGACY_APT_MAP.get(key.toLowerCase());
            List<QuizQuestion> allApt = quizRepository.getQuestionsByType("aptitude");
            List<QuizQuestion> matched = new ArrayList<>();
            for (QuizQuestion q : allApt) {
                if (aptTopics.stream().anyMatch(t -> t.equalsIgnoreCase(q.getTopicId()))) {
                    matched.add(q);
                }
            }
            return matched.isEmpty() ? allApt : matched;
        }

        // Check by exact subjectId (e.g., "dbms", "java", "web_tech")
        List<QuizQuestion> bySubject = quizRepository.getQuestionsBySubject(key);
        if (!bySubject.isEmpty()) {
            return bySubject;
        }

        // Check by exact topicId (e.g., "dbms_norm", "java_coll", "Percentage")
        List<QuizQuestion> byTopic = quizRepository.getQuestionsByTopic(key);
        if (!byTopic.isEmpty()) {
            return byTopic;
        }

        // Fallback cleanly to type
        return quizRepository.getQuestionsByType(key.toLowerCase().startsWith("apt") ? "aptitude" : "core_cs");
    }

    public Map<String, Object> checkSingleAnswer(String questionId, int selectedIndex) {
        Optional<QuizQuestion> opt = quizRepository.getQuestionById(questionId);
        if (opt.isEmpty()) {
            throw new IllegalArgumentException("Question not found: " + questionId);
        }
        QuizQuestion q = opt.get();
        boolean isCorrect = (selectedIndex == q.getCorrectOptionIndex());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("questionId", q.getId());
        res.put("topicId", q.getTopicId());
        res.put("subjectId", q.getSubjectId());
        res.put("difficulty", q.getDifficulty());
        res.put("questionType", q.getQuestionType());
        res.put("userSelected", selectedIndex);
        res.put("isCorrect", isCorrect);
        res.put("correctOptionIndex", q.getCorrectOptionIndex());
        res.put("explanation", q.getExplanation() != null ? q.getExplanation() : "");
        return res;
    }

    public List<Map<String, Object>> getPracticeQuestions(String typeOrCategory, String topicId) {
        List<QuizQuestion> all = quizRepository.getAllQuestions();
        List<Map<String, Object>> result = new ArrayList<>();

        for (QuizQuestion q : all) {
            boolean matchesType = typeOrCategory == null || typeOrCategory.isBlank() ||
                    "ALL".equalsIgnoreCase(typeOrCategory) ||
                    typeOrCategory.equalsIgnoreCase(q.getSubjectOrType()) ||
                    typeOrCategory.equalsIgnoreCase(q.getSubjectId());

            boolean matchesTopic = topicId == null || topicId.isBlank() ||
                    "ALL".equalsIgnoreCase(topicId) ||
                    topicId.equalsIgnoreCase(q.getTopicId());

            if (matchesType && matchesTopic) {
                result.add(q.toMap(true));
            }
        }
        return result;
    }

    public Map<String, Object> evaluateQuiz(String userId, String topicId, String topicName, String type, Map<String, Integer> userAnswers) {
        return evaluateQuiz(userId, topicId, topicName, type, "ALL", userAnswers);
    }

    public Map<String, Object> evaluateQuiz(String userId, String topicId, String topicName, String type, String difficulty, Map<String, Integer> userAnswers) {
        int score = 0;
        int total = userAnswers != null ? userAnswers.size() : 0;
        List<Map<String, Object>> breakdown = new ArrayList<>();
        List<Map<String, Object>> incorrectReview = new ArrayList<>();
        List<Map<String, Object>> detailRecords = new ArrayList<>();
        Set<String> observedSubjects = new LinkedHashSet<>();

        if (userAnswers != null) {
            for (Map.Entry<String, Integer> entry : userAnswers.entrySet()) {
                String qId = entry.getKey();
                int selected = entry.getValue();
                Optional<QuizQuestion> opt = quizRepository.getQuestionById(qId);

                Map<String, Object> item = new LinkedHashMap<>();
                item.put("questionId", qId);
                item.put("userSelected", selected);

                if (opt.isPresent()) {
                    QuizQuestion q = opt.get();
                    boolean isCorrect = (selected == q.getCorrectOptionIndex());
                    if (isCorrect) score++;
                    if (q.getSubjectId() != null && !q.getSubjectId().isBlank()) {
                        observedSubjects.add(q.getSubjectId());
                    }

                    item.put("topicId", q.getTopicId());
                    item.put("subjectId", q.getSubjectId());
                    item.put("difficulty", q.getDifficulty());
                    item.put("questionType", q.getQuestionType());
                    item.put("question", q.getQuestion());
                    item.put("options", q.getOptions());
                    item.put("correctOptionIndex", q.getCorrectOptionIndex());
                    item.put("isCorrect", isCorrect);
                    item.put("explanation", q.getExplanation());

                    if (!isCorrect) {
                        incorrectReview.add(item);
                    }

                    Map<String, Object> rec = new LinkedHashMap<>();
                    rec.put("qid", q.getId());
                    rec.put("tid", q.getTopicId());
                    rec.put("sid", q.getSubjectId());
                    rec.put("diff", q.getDifficulty());
                    rec.put("ok", isCorrect ? 1 : 0);
                    detailRecords.add(rec);
                } else {
                    item.put("isCorrect", false);
                    incorrectReview.add(item);
                }
                breakdown.add(item);
            }
        }

        int incorrectCount = Math.max(0, total - score);
        String resolvedSubjectId = resolveSubjectId(topicId, type, observedSubjects);
        String resolvedDifficulty = (difficulty != null && !difficulty.isBlank()) ? difficulty : "ALL";
        String resolvedTopicName = resolveTopicName(topicId, topicName);

        int attemptNumber = quizRepository.getAttemptCountForTopic(userId, topicId) + 1;
        String attemptId = "att_" + UUID.randomUUID().toString().substring(0, 8);
        String detailsJson = SimpleJson.stringify(detailRecords);

        QuizAttempt attempt = new QuizAttempt(
                attemptId,
                userId,
                topicId,
                resolvedTopicName,
                type,
                resolvedSubjectId,
                resolvedDifficulty,
                score,
                incorrectCount,
                total,
                attemptNumber,
                detailsJson
        );
        quizRepository.recordAttempt(attempt);

        // Apply strict quiz-based topic completion rule (NEVER on quiz open; only on qualifying completed submission)
        boolean topicCompleted = false;
        String completedTopicId = null;
        String completedTopicName = null;
        int percentage = total > 0 ? (int) Math.round(((double) score / total) * 100) : 0;

        if ("core_cs".equalsIgnoreCase(type)
                && coreSubjectService != null
                && progressRepository != null
                && total >= MIN_QUESTIONS_FOR_AUTO_TOPIC_COMPLETION
                && percentage >= PASS_THRESHOLD_PERCENT) {
            CoreTopic topicObj = coreSubjectService.getTopicById(topicId);
            if (topicObj != null) {
                progressRepository.toggleCoreTopic(userId, topicObj.getId(), true);
                topicCompleted = true;
                completedTopicId = topicObj.getId();
                completedTopicName = topicObj.getName();
            }
        }

        if (streakService != null) {
            streakService.recordActivity(userId, null, "quiz", "Completed Quiz: " + resolvedTopicName, score + "/" + total + " correct (" + percentage + "%)");
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("attemptId", attemptId);
        response.put("topicId", topicId);
        response.put("topicName", resolvedTopicName);
        response.put("subjectId", resolvedSubjectId);
        response.put("difficulty", resolvedDifficulty);
        response.put("score", score);
        response.put("incorrectCount", incorrectCount);
        response.put("totalQuestions", total);
        response.put("percentage", percentage);
        response.put("attemptNumber", attemptNumber);
        response.put("topicCompleted", topicCompleted);
        if (completedTopicId != null) {
            response.put("completedTopicId", completedTopicId);
            response.put("completedTopicName", completedTopicName);
        }
        response.put("breakdown", breakdown);
        response.put("incorrectReview", incorrectReview);
        return response;
    }

    private String resolveSubjectId(String topicId, String type, Set<String> observedSubjects) {
        if ("aptitude".equalsIgnoreCase(type)) return "aptitude";
        if (coreSubjectService != null && topicId != null) {
            if (coreSubjectService.getSubjectById(topicId) != null) {
                return coreSubjectService.getSubjectById(topicId).getId();
            }
            CoreTopic t = coreSubjectService.getTopicById(topicId);
            if (t != null) {
                return t.getSubjectId();
            }
        }
        if (observedSubjects.size() == 1) {
            return observedSubjects.iterator().next();
        }
        return topicId != null ? topicId : "core_cs";
    }

    private String resolveTopicName(String topicId, String suppliedName) {
        if (suppliedName != null && !suppliedName.isBlank() && !suppliedName.equals(topicId)) {
            return suppliedName;
        }
        if (coreSubjectService != null && topicId != null) {
            CoreSubject sub = coreSubjectService.getSubjectById(topicId);
            if (sub != null) return sub.getName();
            CoreTopic t = coreSubjectService.getTopicById(topicId);
            if (t != null) return t.getName();
        }
        if ("core_cs".equalsIgnoreCase(topicId)) return "Full Core CS Mock Assessment";
        if ("aptitude".equalsIgnoreCase(topicId)) return "Full Quantitative Aptitude Assessment";
        return suppliedName != null ? suppliedName : topicId;
    }

    public List<Map<String, Object>> getUserAttempts(String userId) {
        List<QuizAttempt> attempts = quizRepository.getAttemptsByUser(userId);
        List<Map<String, Object>> list = new ArrayList<>();
        for (QuizAttempt a : attempts) {
            list.add(a.toMap());
        }
        return list;
    }

    public Map<String, Object> getUserQuizAnalytics(String userId) {
        return computeQuizAnalytics(quizRepository.getAttemptsByUser(userId), coreSubjectService);
    }

    @SuppressWarnings("unchecked")
    public static Map<String, Object> computeQuizAnalytics(List<QuizAttempt> attempts, CoreSubjectService coreSubjectService) {
        int totalAttempts = attempts != null ? attempts.size() : 0;
        int totalAttempted = 0;
        int totalCorrect = 0;
        int bestPercent = 0;
        int latestPercent = 0;

        int coreAttempts = 0, coreCorrect = 0, coreTotal = 0;
        int aptAttempts = 0, aptCorrect = 0, aptTotal = 0;

        // Per-difficulty accumulators
        Map<String, int[]> diffAgg = new LinkedHashMap<>(); // [attempted, correct]
        for (String d : List.of("Easy", "Medium", "Hard")) {
            diffAgg.put(d, new int[]{0, 0});
        }

        // Per-subject & per-topic accumulators
        Map<String, Agg> subAggMap = new LinkedHashMap<>();
        Map<String, Agg> topicAggMap = new LinkedHashMap<>();

        if (attempts != null && !attempts.isEmpty()) {
            // Attempts come sorted DESC (index 0 = latest)
            QuizAttempt latest = attempts.get(0);
            latestPercent = latest.getTotalQuestions() > 0
                    ? (int) Math.round(((double) latest.getScore() / latest.getTotalQuestions()) * 100)
                    : 0;

            for (QuizAttempt a : attempts) {
                int qTotal = Math.max(0, a.getTotalQuestions());
                int qScore = Math.max(0, a.getScore());
                int pct = qTotal > 0 ? (int) Math.round(((double) qScore / qTotal) * 100) : 0;
                if (pct > bestPercent) bestPercent = pct;

                totalAttempted += qTotal;
                totalCorrect += qScore;

                if ("core_cs".equalsIgnoreCase(a.getType())) {
                    coreAttempts++;
                    coreCorrect += qScore;
                    coreTotal += qTotal;
                } else {
                    aptAttempts++;
                    aptCorrect += qScore;
                    aptTotal += qTotal;
                }

                // Resolve subject ID
                String sid = a.getSubjectId();
                if ((sid == null || sid.isBlank()) && coreSubjectService != null && a.getTopicId() != null) {
                    if (coreSubjectService.getSubjectById(a.getTopicId()) != null) {
                        sid = coreSubjectService.getSubjectById(a.getTopicId()).getId();
                    } else if (coreSubjectService.getTopicById(a.getTopicId()) != null) {
                        sid = coreSubjectService.getTopicById(a.getTopicId()).getSubjectId();
                    }
                }
                if (sid == null || sid.isBlank()) {
                    sid = "aptitude".equalsIgnoreCase(a.getType()) ? "aptitude" : (a.getTopicId() != null ? a.getTopicId() : "core_cs");
                }

                final String finalSid = sid;
                final String subName = resolveSubjectDisplayName(finalSid, a.getType(), coreSubjectService);
                Agg sAgg = subAggMap.computeIfAbsent(finalSid, k -> new Agg(k, subName, a.getType()));
                sAgg.record(qScore, qTotal, pct);

                // Topic aggregation
                String tid = a.getTopicId() != null ? a.getTopicId() : finalSid;
                String tName = a.getTopicName() != null && !a.getTopicName().isBlank() ? a.getTopicName() : tid;
                Agg tAgg = topicAggMap.computeIfAbsent(tid, k -> new Agg(k, tName, finalSid));
                tAgg.record(qScore, qTotal, pct);

                // Per-question difficulty & subject granular detail if stored
                boolean parsedDetails = false;
                if (a.getDetailsJson() != null && !a.getDetailsJson().isBlank()) {
                    try {
                        List<Object> parsed = SimpleJson.parseArray(a.getDetailsJson());
                        for (Object o : parsed) {
                            if (o instanceof Map) {
                                Map<String, Object> m = (Map<String, Object>) o;
                                String diff = QuizQuestion.normalizeDifficulty(String.valueOf(m.getOrDefault("diff", "Medium")));
                                boolean ok = ((Number) m.getOrDefault("ok", 0)).intValue() == 1;
                                int[] da = diffAgg.get(diff);
                                if (da != null) {
                                    da[0]++;
                                    if (ok) da[1]++;
                                }
                                parsedDetails = true;
                            }
                        }
                    } catch (Exception ignored) {
                    }
                }
                if (!parsedDetails && qTotal > 0 && a.getDifficulty() != null && !"ALL".equalsIgnoreCase(a.getDifficulty())) {
                    String diff = QuizQuestion.normalizeDifficulty(a.getDifficulty());
                    int[] da = diffAgg.get(diff);
                    if (da != null) {
                        da[0] += qTotal;
                        da[1] += qScore;
                    }
                }
            }
        }

        int totalIncorrect = Math.max(0, totalAttempted - totalCorrect);
        int overallAccuracy = totalAttempted > 0 ? (int) Math.round(((double) totalCorrect / totalAttempted) * 100) : 0;
        int avgCorePercent = coreTotal > 0 ? (int) Math.round(((double) coreCorrect / coreTotal) * 100) : 0;
        int avgAptPercent = aptTotal > 0 ? (int) Math.round(((double) aptCorrect / aptTotal) * 100) : 0;

        List<Map<String, Object>> difficultyPerformance = new ArrayList<>();
        for (Map.Entry<String, int[]> e : diffAgg.entrySet()) {
            int att = e.getValue()[0];
            int corr = e.getValue()[1];
            Map<String, Object> dMap = new LinkedHashMap<>();
            dMap.put("difficulty", e.getKey());
            dMap.put("attempted", att);
            dMap.put("correct", corr);
            dMap.put("incorrect", Math.max(0, att - corr));
            dMap.put("accuracy", att > 0 ? Math.round(((double) corr / att) * 100) : 0);
            difficultyPerformance.add(dMap);
        }

        List<Map<String, Object>> subjectPerformance = new ArrayList<>();
        for (Agg agg : subAggMap.values()) {
            subjectPerformance.add(agg.toMap());
        }

        List<Map<String, Object>> topicPerformance = new ArrayList<>();
        for (Agg agg : topicAggMap.values()) {
            topicPerformance.add(agg.toMap());
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalAttempts", totalAttempts);
        stats.put("totalQuestionsAttempted", totalAttempted);
        stats.put("totalCorrect", totalCorrect);
        stats.put("totalIncorrect", totalIncorrect);
        stats.put("overallAccuracy", overallAccuracy);
        stats.put("bestScorePercent", bestPercent);
        stats.put("latestScorePercent", latestPercent);
        stats.put("coreCsAttempts", coreAttempts);
        stats.put("coreCsQuestionsAttempted", coreTotal);
        stats.put("coreCsCorrect", coreCorrect);
        stats.put("coreCsAverageScore", avgCorePercent);
        stats.put("aptitudeAttempts", aptAttempts);
        stats.put("aptitudeQuestionsAttempted", aptTotal);
        stats.put("aptitudeCorrect", aptCorrect);
        stats.put("aptitudeAverageScore", avgAptPercent);
        stats.put("subjectPerformance", subjectPerformance);
        stats.put("topicPerformance", topicPerformance);
        stats.put("difficultyPerformance", difficultyPerformance);
        return stats;
    }

    private static String resolveSubjectDisplayName(String sid, String type, CoreSubjectService coreSubjectService) {
        if ("aptitude".equalsIgnoreCase(sid) || "aptitude".equalsIgnoreCase(type)) {
            return "Aptitude & Reasoning";
        }
        if ("core_cs".equalsIgnoreCase(sid)) {
            return "Full Core CS Mock";
        }
        if (coreSubjectService != null) {
            CoreSubject sub = coreSubjectService.getSubjectById(sid);
            if (sub != null) return sub.getName();
        }
        return sid;
    }

    private static class Agg {
        final String id;
        final String name;
        final String category;
        int attempts = 0;
        int attempted = 0;
        int correct = 0;
        int bestPercent = 0;
        int latestPercent = -1;

        Agg(String id, String name, String category) {
            this.id = id;
            this.name = name;
            this.category = category;
        }

        void record(int score, int total, int pct) {
            attempts++;
            attempted += total;
            correct += score;
            if (pct > bestPercent) bestPercent = pct;
            if (latestPercent < 0) latestPercent = pct; // First seen is newest because attempts sorted DESC
        }

        Map<String, Object> toMap() {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", id);
            m.put("name", name);
            m.put("category", category);
            m.put("attempts", attempts);
            m.put("questionsAttempted", attempted);
            m.put("correct", correct);
            m.put("incorrect", Math.max(0, attempted - correct));
            m.put("bestPercent", bestPercent);
            m.put("latestPercent", Math.max(0, latestPercent));
            m.put("averagePercent", attempted > 0 ? Math.round(((double) correct / attempted) * 100) : 0);
            return m;
        }
    }
}
