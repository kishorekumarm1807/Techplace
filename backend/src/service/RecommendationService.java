package service;

import model.AptitudeProblem;
import model.CoreSubject;
import model.CoreTopic;
import model.DSAProblem;
import model.QuizAttempt;
import model.QuizQuestion;
import repository.AptitudeProblemRepository;
import repository.DSARepository;
import repository.ProgressRepository;
import repository.QuizRepository;
import util.SimpleJson;

import java.util.*;

public class RecommendationService {
    private final DSARepository dsaRepository;
    private final ProgressRepository progressRepository;
    private final AptitudeProblemRepository aptitudeProblemRepository;
    private final AptitudeService aptitudeService;
    private final CoreSubjectService coreSubjectService;
    private final QuizRepository quizRepository;
    private final DSACurriculumService dsaCurriculumService;

    public RecommendationService(DSARepository dsaRepository,
                                 ProgressRepository progressRepository,
                                 AptitudeProblemRepository aptitudeProblemRepository,
                                 AptitudeService aptitudeService,
                                 CoreSubjectService coreSubjectService,
                                 QuizRepository quizRepository) {
        this(dsaRepository, progressRepository, aptitudeProblemRepository, aptitudeService,
                coreSubjectService, quizRepository, new DSACurriculumService());
    }

    public RecommendationService(DSARepository dsaRepository,
                                 ProgressRepository progressRepository,
                                 AptitudeProblemRepository aptitudeProblemRepository,
                                 AptitudeService aptitudeService,
                                 CoreSubjectService coreSubjectService,
                                 QuizRepository quizRepository,
                                 DSACurriculumService dsaCurriculumService) {
        this.dsaRepository = dsaRepository;
        this.progressRepository = progressRepository;
        this.aptitudeProblemRepository = aptitudeProblemRepository;
        this.aptitudeService = aptitudeService;
        this.coreSubjectService = coreSubjectService;
        this.quizRepository = quizRepository;
        this.dsaCurriculumService = dsaCurriculumService != null ? dsaCurriculumService : new DSACurriculumService();
    }

    public List<Map<String, Object>> generateRecommendations(String userId) {
        List<DSAProblem> dsaProblems = dsaRepository.findByUserId(userId);
        List<AptitudeProblem> aptProblems = aptitudeProblemRepository != null
                ? aptitudeProblemRepository.findByUserId(userId)
                : Collections.emptyList();
        Map<String, Integer> aptProgressMap = progressRepository.getAptitudeProgress(userId);
        Set<String> completedCoreTopicIds = progressRepository.getCompletedCoreTopics(userId);
        Map<String, String> codingPrefs = progressRepository.getRecommendationPreferences(userId, "coding");
        Map<String, String> aptPrefs = progressRepository.getRecommendationPreferences(userId, "aptitude");

        // EXACTLY THREE RECOMMENDATION CATEGORIES:
        // 1. Coding / DSA Recommendations
        // 2. Aptitude Recommendations
        // 3. Core CS / Theory Recommendations
        List<Map<String, Object>> recommendations = new ArrayList<>();

        // Category 1: Coding / DSA
        Map<String, Object> dsaRec = generateDsaRecommendation(dsaProblems, codingPrefs);
        if (dsaRec != null) {
            dsaRec.put("inProgressProblems", extractInProgressDsa(dsaProblems));
            recommendations.add(dsaRec);
        }

        // Category 2: Aptitude
        Map<String, Object> aptRec = generateAptitudeRecommendation(aptProblems, aptProgressMap, aptPrefs);
        if (aptRec != null) {
            aptRec.put("inProgressProblems", extractInProgressAptitude(aptProblems));
            recommendations.add(aptRec);
        }

        // Category 3: Core CS / Theory
        Map<String, Object> coreRec = generateCoreCsRecommendation(userId, completedCoreTopicIds);
        if (coreRec != null) recommendations.add(coreRec);

        return recommendations;
    }

    public void saveHardPracticeChoice(String userId, String scope, String itemKey, String choice) {
        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException("User ID is required");
        }
        String cleanScope = scope != null ? scope.trim().toLowerCase() : "";
        if (!"coding".equals(cleanScope) && !"aptitude".equals(cleanScope)) {
            throw new IllegalArgumentException("Scope must be 'coding' or 'aptitude'");
        }
        String cleanChoice = choice != null ? choice.trim().toLowerCase() : "";
        if (!"practice_hard".equals(cleanChoice) && !"continue".equals(cleanChoice)) {
            throw new IllegalArgumentException("Choice must be 'practice_hard' or 'continue'");
        }
        String rawItem = itemKey != null ? itemKey.trim() : "";
        if (rawItem.isEmpty()) {
            throw new IllegalArgumentException("Category or topic name is required");
        }
        String canonicalItem = "coding".equals(cleanScope)
                ? DSACurriculumService.toCanonicalCategory(rawItem)
                : AptitudeScoringService.toCanonicalTopic(rawItem);
        progressRepository.saveRecommendationPreference(userId, cleanScope, canonicalItem, cleanChoice);
    }

    // =========================================================================
    // 1. CODING / DSA — FIXED 32-CATEGORY ROADMAP PROGRESSION ENGINE
    //    Targets per category: Easy 3 (Compulsory), Medium 3 (Compulsory), Hard 2 (Optional)
    // =========================================================================
    private static final int DSA_EASY_TARGET = 3;
    private static final int DSA_MEDIUM_TARGET = 3;
    private static final int DSA_HARD_TARGET = 2;

    private Map<String, Object> generateDsaRecommendation(List<DSAProblem> dsaProblems, Map<String, String> codingPrefs) {
        Map<String, String> prefs = codingPrefs != null ? codingPrefs : Collections.emptyMap();
        Map<String, DSAProblem> uniqueCompleted = new LinkedHashMap<>();
        List<DSAProblem> inProgressDsa = new ArrayList<>();
        if (dsaProblems != null) {
            for (DSAProblem p : dsaProblems) {
                if (p == null) continue;
                String status = p.getStatus() != null ? p.getStatus().trim() : "Completed";
                if ("In Progress".equalsIgnoreCase(status) || "Attempted".equalsIgnoreCase(status)) {
                    inProgressDsa.add(p);
                    continue;
                }
                if (!isCompletedDsa(p)) continue;
                String key = DSACurriculumService.normalizeTitle(p.getName());
                if (key.isEmpty()) {
                    key = p.getId() != null ? p.getId() : UUID.randomUUID().toString();
                }
                uniqueCompleted.putIfAbsent(key, p);
            }
        }
        Collection<DSAProblem> validProblems = uniqueCompleted.values();
        int totalSolved = validProblems.size();

        List<DSACurriculumService.TopicSpec> allTopics = dsaCurriculumService.getTopics();
        int totalTopicsCount = allTopics.size();

        List<DsaTopicProgress> progressList = new ArrayList<>();
        Map<String, DsaTopicProgress> byCategory = new LinkedHashMap<>();
        List<Map<String, Object>> optionalHardAvailableItems = new ArrayList<>();
        int coreCompletedCategories = 0;

        for (DSACurriculumService.TopicSpec spec : allTopics) {
            DsaTopicProgress prog = evaluateTopicProgress(spec, validProblems, inProgressDsa);
            progressList.add(prog);
            byCategory.put(spec.category, prog);
            if (isDsaCoreComplete(prog)) {
                coreCompletedCategories++;
                if (prog.hardSolved < DSA_HARD_TARGET) {
                    Map<String, Object> optItem = new LinkedHashMap<>();
                    optItem.put("item", spec.category);
                    optItem.put("category", spec.category);
                    optItem.put("hardSolved", prog.hardSolved);
                    optItem.put("hardTarget", DSA_HARD_TARGET);
                    optItem.put("remainingHard", DSA_HARD_TARGET - prog.hardSolved);
                    optItem.put("choice", prefs.getOrDefault(spec.category, ""));
                    optionalHardAvailableItems.add(optItem);
                }
            }
        }

        // Fixed 1..32 Roadmap Pass:
        // 1. First incomplete category (Easy < 3 or Medium < 3) gets core recommendation.
        // 2. First core-complete category with unfinished optional Hard (< 2) triggers either:
        //    - Optional Hard decision prompt (if user hasn't chosen yet),
        //    - Optional Hard practice (if user chose 'practice_hard'),
        //    - Skip forward (if user chose 'continue').
        for (DsaTopicProgress prog : progressList) {
            if (prog.availableProblemsCount <= 0) continue;
            if (!isCategoryPrerequisitesMet(prog.spec, byCategory)) continue;

            if (!isDsaCoreComplete(prog)) {
                boolean needsEasy = prog.easySolved < DSA_EASY_TARGET;
                String recDiff = needsEasy ? "Easy" : "Medium";
                int doneInDiff = needsEasy ? prog.easySolved : prog.mediumSolved;
                int targetInDiff = needsEasy ? DSA_EASY_TARGET : DSA_MEDIUM_TARGET;
                int remainingInDiff = targetInDiff - doneInDiff;

                String reason;
                if (totalSolved == 0) {
                    reason = "Begin the 32-category DSA roadmap with " + prog.spec.category + " (complete "
                            + DSA_EASY_TARGET + " Easy and " + DSA_MEDIUM_TARGET + " Medium problems): " + prog.spec.description;
                } else if (needsEasy) {
                    reason = prog.spec.category + " is the next eligible foundational category in your roadmap ("
                            + prog.easySolved + "/" + DSA_EASY_TARGET + " Easy, "
                            + prog.mediumSolved + "/" + DSA_MEDIUM_TARGET + " Medium completed). Solve "
                            + remainingInDiff + " more Easy problem(s) first.";
                } else {
                    reason = "You completed the Easy target (" + prog.easySolved + "/" + DSA_EASY_TARGET + ") in "
                            + prog.spec.category + ". Complete " + remainingInDiff + " more Medium problem(s) ("
                            + prog.mediumSolved + "/" + DSA_MEDIUM_TARGET + ") to finish core mastery. Hard (2) is optional.";
                }

                String priority = ("Programming Fundamentals".equals(prog.spec.tier) || "Core DSA and Coding Patterns".equals(prog.spec.tier))
                        ? "HIGH" : "MEDIUM";
                String priorityLabel = "Step " + prog.spec.order + " of " + totalTopicsCount + " • " + prog.spec.tier;

                Map<String, Object> rec = buildMainCategoryRecommendation(
                        "rec_dsa_roadmap_" + slug(prog.spec.category),
                        priority,
                        priorityLabel,
                        prog,
                        recDiff,
                        reason,
                        false,
                        progressList,
                        prefs,
                        coreCompletedCategories,
                        totalTopicsCount,
                        totalSolved
                );
                rec.put("optionalHardAvailableItems", optionalHardAvailableItems);
                return rec;
            }

            // Category IS core-complete (Easy 3/3 + Medium 3/3)!
            if (prog.hardSolved < DSA_HARD_TARGET) {
                String pref = prefs.get(prog.spec.category);
                DsaTopicProgress nextAfter = findNextIncompleteCategory(prog, progressList, byCategory, prefs);
                String nextCatName = nextAfter != null ? nextAfter.spec.category : null;

                if (pref == null || pref.isBlank()) {
                    // First-time Core Completion Prompt: Offer Practise Hard Problems vs Continue
                    String headline = "Great job! Your core practice target for " + prog.spec.category + " is complete.";
                    String question = "Would you like to try the optional Hard problems before moving forward?";
                    String reason = headline + " " + question + " (Optional Hard progress: "
                            + prog.hardSolved + "/" + DSA_HARD_TARGET + ").";
                    Map<String, Object> rec = buildMainCategoryRecommendation(
                            "rec_dsa_decision_" + slug(prog.spec.category),
                            "HIGH",
                            "Core Complete • Step " + prog.spec.order + " of " + totalTopicsCount,
                            prog,
                            "Hard",
                            reason,
                            true,
                            progressList,
                            prefs,
                            coreCompletedCategories,
                            totalTopicsCount,
                            totalSolved
                    );
                    rec.put("needsHardDecision", true);
                    rec.put("completedItem", prog.spec.category);
                    rec.put("promptHeadline", headline);
                    rec.put("promptQuestion", question);
                    rec.put("nextItem", nextCatName);
                    rec.put("actionLabel", "Practise Hard Problems");
                    rec.put("optionalHardAvailableItems", optionalHardAvailableItems);
                    return rec;
                } else if ("practice_hard".equalsIgnoreCase(pref)) {
                    int remainingHard = DSA_HARD_TARGET - prog.hardSolved;
                    String reason = "Practising optional Hard problems in " + prog.spec.category + " ("
                            + prog.hardSolved + "/" + DSA_HARD_TARGET + " completed, " + remainingHard
                            + " optional remaining). You can continue to "
                            + (nextCatName != null ? nextCatName : "the next category") + " anytime.";
                    Map<String, Object> rec = buildMainCategoryRecommendation(
                            "rec_dsa_hard_active_" + slug(prog.spec.category),
                            "MEDIUM",
                            "Optional Hard Practice • Step " + prog.spec.order,
                            prog,
                            "Hard",
                            reason,
                            true,
                            progressList,
                            prefs,
                            coreCompletedCategories,
                            totalTopicsCount,
                            totalSolved
                    );
                    rec.put("practicingOptionalHard", true);
                    rec.put("canContinueToNext", true);
                    rec.put("completedItem", prog.spec.category);
                    rec.put("nextItem", nextCatName);
                    rec.put("actionLabel", "Practise Hard Problems (" + prog.hardSolved + "/" + DSA_HARD_TARGET + ")");
                    rec.put("optionalHardAvailableItems", optionalHardAvailableItems);
                    return rec;
                }
                // If "continue", skip non-blockingly to the next category in the fixed roadmap
            }
        }

        // Wave 2: All 32 categories have met Easy 3/3 + Medium 3/3 (or skipped)! Offer remaining optional Hard
        for (DsaTopicProgress prog : progressList) {
            if (prog.availableProblemsCount <= 0) continue;
            if (prog.hardSolved < DSA_HARD_TARGET) {
                int remainingHard = DSA_HARD_TARGET - prog.hardSolved;
                String reason = "All core targets (Easy 3/3 and Medium 3/3) across all " + totalTopicsCount
                        + " categories are complete! Optionally solve " + remainingHard + " Hard problem(s) in "
                        + prog.spec.category + " (" + prog.hardSolved + "/" + DSA_HARD_TARGET + " Hard).";
                Map<String, Object> rec = buildMainCategoryRecommendation(
                        "rec_dsa_hard_" + slug(prog.spec.category),
                        "MEDIUM",
                        "Optional Hard Practice",
                        prog,
                        "Hard",
                        reason,
                        true,
                        progressList,
                        prefs,
                        coreCompletedCategories,
                        totalTopicsCount,
                        totalSolved
                );
                rec.put("optionalHardAvailableItems", optionalHardAvailableItems);
                return rec;
            }
        }

        // Wave 3: Mastered all 32 categories + Hard targets
        List<Map<String, Object>> revisionTasks = new ArrayList<>();
        DsaTopicProgress dpProg = byCategory.get("Dynamic Programming");
        DsaTopicProgress grpProg = byCategory.get("Graphs");
        DsaTopicProgress treeProg = byCategory.get("Trees and Binary Trees");
        if (dpProg != null) {
            revisionTasks.add(buildDsaCategoryTaskMap("Dynamic Programming — Core & Hard revision complete", "Dynamic Programming", "Medium", dpProg.availableProblemsCount, 3, 3, true, false));
        }
        if (grpProg != null) {
            revisionTasks.add(buildDsaCategoryTaskMap("Graphs — Traversal & Shortest Path revision complete", "Graphs", "Medium", grpProg.availableProblemsCount, 3, 3, true, false));
        }
        if (treeProg != null) {
            revisionTasks.add(buildDsaCategoryTaskMap("Trees and Binary Trees — Recursive & BFS patterns complete", "Trees and Binary Trees", "Medium", treeProg.availableProblemsCount, 3, 3, true, false));
        }

        Map<String, Object> revRec = buildDsaRecommendationPayload(
                "rec_dsa_revision",
                "MEDIUM",
                "Roadmap Complete",
                "Dynamic Programming",
                "All " + totalTopicsCount + " main DSA categories have achieved 3 Easy, 3 Medium, and 2 Hard targets. Revisit interview sets periodically.",
                revisionTasks,
                coreCompletedCategories + "/" + totalTopicsCount + " categories core-complete • " + totalSolved + " solved",
                "Practise Dynamic Programming",
                "Dynamic Programming",
                "Medium",
                "Maintain consistency alongside Core CS and Aptitude preparation.",
                "Practise Dynamic Programming"
        );
        revRec.put("availableProblemsCount", dpProg != null ? dpProg.availableProblemsCount : 0);
        revRec.put("easySolved", dpProg != null ? dpProg.easySolved : 3);
        revRec.put("mediumSolved", dpProg != null ? dpProg.mediumSolved : 3);
        revRec.put("hardSolved", dpProg != null ? dpProg.hardSolved : 2);
        revRec.put("easyTarget", DSA_EASY_TARGET);
        revRec.put("mediumTarget", DSA_MEDIUM_TARGET);
        revRec.put("hardTarget", DSA_HARD_TARGET);
        revRec.put("optionalHardAvailableItems", optionalHardAvailableItems);
        return revRec;
    }

    private boolean isDsaCoreComplete(DsaTopicProgress prog) {
        return prog != null && prog.easySolved >= DSA_EASY_TARGET && prog.mediumSolved >= DSA_MEDIUM_TARGET;
    }

    private boolean isCategoryPrerequisitesMet(DSACurriculumService.TopicSpec spec, Map<String, DsaTopicProgress> byCategory) {
        if (spec == null) return true;
        String cat = spec.category;
        switch (cat) {
            case "Two Pointers":
            case "Sliding Window":
            case "Prefix Sum":
            case "Matrix":
            case "Intervals":
            case "Greedy Algorithms":
            case "Backtracking":
                return isDsaCoreCompleteOrStarted(byCategory, "Arrays", 1) || isDsaCoreCompleteOrStarted(byCategory, "Strings", 1);
            case "Binary Search Trees":
                return isDsaCoreCompleteOrStarted(byCategory, "Trees and Binary Trees", 1);
            case "Heap and Priority Queue":
                return isDsaCoreCompleteOrStarted(byCategory, "Sorting", 1) || isDsaCoreCompleteOrStarted(byCategory, "Arrays", 1);
            case "Trie":
                return isDsaCoreCompleteOrStarted(byCategory, "Strings", 1) && isDsaCoreCompleteOrStarted(byCategory, "Trees and Binary Trees", 1);
            case "Graphs":
                return isDsaCoreCompleteOrStarted(byCategory, "Queue and Deque", 1) || isDsaCoreCompleteOrStarted(byCategory, "Trees and Binary Trees", 1);
            case "Union Find (DSU)":
                return isDsaCoreCompleteOrStarted(byCategory, "Graphs", 1);
            case "Dynamic Programming":
                return isDsaCoreCompleteOrStarted(byCategory, "Recursion", 1) || isDsaCoreCompleteOrStarted(byCategory, "Arrays", 1);
            case "Advanced Graph Algorithms":
                return isDsaCoreCompleteOrStarted(byCategory, "Graphs", 2);
            case "Advanced String Algorithms":
                return isDsaCoreCompleteOrStarted(byCategory, "Strings", 2);
            case "Advanced Data Structures":
                return isDsaCoreCompleteOrStarted(byCategory, "Arrays", 2) && isDsaCoreCompleteOrStarted(byCategory, "Trees and Binary Trees", 1);
            default:
                return true;
        }
    }

    private boolean isDsaCoreCompleteOrStarted(Map<String, DsaTopicProgress> byCategory, String cat, int minSolved) {
        DsaTopicProgress p = byCategory.get(cat);
        return p != null && p.totalSolvedInTopic >= minSolved;
    }

    private Map<String, Object> buildMainCategoryRecommendation(String id,
                                                                String priority,
                                                                String priorityLabel,
                                                                DsaTopicProgress prog,
                                                                String difficulty,
                                                                String reasonText,
                                                                boolean optionalOnly,
                                                                List<DsaTopicProgress> allProgress,
                                                                Map<String, String> prefs,
                                                                int coreCompletedCount,
                                                                int totalTopicsCount,
                                                                int totalSolved) {
        List<Map<String, Object>> tasks = buildDifficultyTargetTasks(prog);
        String currentStatus = coreCompletedCount + "/" + totalTopicsCount + " categories core-complete (3E+3M) • " + totalSolved + " solved";
        String nextAction = "Practise " + prog.spec.category + " (" + difficulty + " • Easy "
                + Math.min(prog.easySolved, DSA_EASY_TARGET) + "/" + DSA_EASY_TARGET + ", Medium "
                + Math.min(prog.mediumSolved, DSA_MEDIUM_TARGET) + "/" + DSA_MEDIUM_TARGET + ").";

        Map<String, DsaTopicProgress> byCat = new LinkedHashMap<>();
        for (DsaTopicProgress p : allProgress) byCat.put(p.spec.category, p);
        DsaTopicProgress nextAfter = findNextIncompleteCategory(prog, allProgress, byCat, prefs);
        String afterText = nextAfter != null
                ? "Once Easy (3/3) and Medium (3/3) are completed in " + prog.spec.category + ", your roadmap offers optional Hard practice or moves to " + nextAfter.spec.category + "."
                : "All 32 categories' core Easy & Medium targets will be complete!";

        Map<String, Object> rec = buildDsaRecommendationPayload(
                id,
                priority,
                priorityLabel,
                prog.spec.category,
                reasonText,
                tasks,
                currentStatus,
                nextAction,
                prog.spec.category,
                difficulty,
                afterText,
                "Practise " + prog.spec.category
        );
        rec.put("availableProblemsCount", prog.availableProblemsCount);
        rec.put("tier", prog.spec.tier);
        rec.put("easySolved", prog.easySolved);
        rec.put("mediumSolved", prog.mediumSolved);
        rec.put("hardSolved", prog.hardSolved);
        rec.put("easyTarget", DSA_EASY_TARGET);
        rec.put("mediumTarget", DSA_MEDIUM_TARGET);
        rec.put("hardTarget", DSA_HARD_TARGET);
        return rec;
    }

    private DsaTopicProgress findNextIncompleteCategory(DsaTopicProgress current,
                                                        List<DsaTopicProgress> allProgress,
                                                        Map<String, DsaTopicProgress> byCategory,
                                                        Map<String, String> prefs) {
        boolean seenCurrent = false;
        for (DsaTopicProgress other : allProgress) {
            if (other == current) {
                seenCurrent = true;
                continue;
            }
            if (!seenCurrent) continue;
            if (other.availableProblemsCount <= 0) continue;
            if (!isDsaCoreComplete(other)) {
                return other;
            }
            if (other.hardSolved < DSA_HARD_TARGET && !"continue".equalsIgnoreCase(prefs.get(other.spec.category))) {
                return other;
            }
        }
        for (DsaTopicProgress other : allProgress) {
            if (other != current && !isDsaCoreComplete(other) && other.availableProblemsCount > 0) {
                return other;
            }
        }
        return null;
    }

    private List<Map<String, Object>> buildDifficultyTargetTasks(DsaTopicProgress active) {
        List<Map<String, Object>> tasks = new ArrayList<>();
        int eDone = Math.min(active.easySolved, DSA_EASY_TARGET);
        int mDone = Math.min(active.mediumSolved, DSA_MEDIUM_TARGET);
        int hDone = Math.min(active.hardSolved, DSA_HARD_TARGET);

        tasks.add(buildDsaCategoryTaskMap(
                active.spec.category + " — Easy Problems (Compulsory): " + eDone + "/" + DSA_EASY_TARGET + " solved",
                active.spec.category, "Easy", active.availableProblemsCount,
                DSA_EASY_TARGET, eDone, active.easySolved >= DSA_EASY_TARGET, false
        ));
        tasks.add(buildDsaCategoryTaskMap(
                active.spec.category + " — Medium Problems (Compulsory): " + mDone + "/" + DSA_MEDIUM_TARGET + " solved",
                active.spec.category, "Medium", active.availableProblemsCount,
                DSA_MEDIUM_TARGET, mDone, active.mediumSolved >= DSA_MEDIUM_TARGET, false
        ));
        tasks.add(buildDsaCategoryTaskMap(
                active.spec.category + " — Hard Problems (Optional): " + hDone + "/" + DSA_HARD_TARGET + " solved",
                active.spec.category, "Hard", active.availableProblemsCount,
                DSA_HARD_TARGET, hDone, active.hardSolved >= DSA_HARD_TARGET, true
        ));
        return tasks;
    }

    private String lowerFirst(String s) {
        if (s == null || s.isBlank()) return "core concepts and problem-solving patterns.";
        String trimmed = s.trim();
        return Character.toLowerCase(trimmed.charAt(0)) + trimmed.substring(1);
    }

    private Map<String, Object> buildDsaRecommendationPayload(String id, String priority, String priorityLabel,
                                                              String title, String reasonText,
                                                              List<Map<String, Object>> tasks, String currentStatus,
                                                              String nextAction, String topic, String difficulty,
                                                              String afterCompletion, String actionLabel) {
        Map<String, Object> rec = buildRecommendation(
                id,
                "Coding / DSA Recommendations",
                "coding",
                priority,
                priorityLabel,
                title,
                reasonText,
                tasks,
                currentStatus,
                nextAction,
                topic,
                difficulty,
                actionLabel,
                "coding",
                topic
        );
        rec.put("afterCompletion", afterCompletion);
        return rec;
    }

    private Map<String, Object> buildDsaCategoryTaskMap(String text, String topic, String difficulty,
                                                        int availableProblemsCount, int targetCount, int completedCount,
                                                        boolean isCompleted, boolean optional) {
        int remaining = Math.max(0, targetCount - completedCount);
        Map<String, Object> m = new LinkedHashMap<>();
        String label = isCompleted ? text + " (Completed)" : (optional ? text + " [Optional]" : text);
        m.put("text", label);
        m.put("title", label);
        m.put("topic", topic);
        m.put("difficulty", difficulty);
        m.put("availableProblemsCount", availableProblemsCount);
        m.put("targetCount", targetCount);
        m.put("completedCount", completedCount);
        m.put("remainingCount", remaining);
        m.put("isCompleted", isCompleted);
        m.put("optional", optional);
        return m;
    }

    private String slug(String s) {
        return s == null ? "topic" : s.toLowerCase().replaceAll("[^a-z0-9]+", "_");
    }

    private DsaTopicProgress evaluateTopicProgress(DSACurriculumService.TopicSpec spec,
                                                     Collection<DSAProblem> validProblems,
                                                     Collection<DSAProblem> inProgressProblems) {
        int easySolved = 0;
        int mediumSolved = 0;
        int hardSolved = 0;
        List<DSAProblem> topicSolved = new ArrayList<>();
        List<DSAProblem> topicInProgress = new ArrayList<>();

        for (DSAProblem p : validProblems) {
            if (DSACurriculumService.toCanonicalCategory(p.getCategory()).equals(spec.category)) {
                topicSolved.add(p);
                String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
                if ("Easy".equalsIgnoreCase(diff)) easySolved++;
                else if ("Hard".equalsIgnoreCase(diff)) hardSolved++;
                else mediumSolved++;
            }
        }

        if (inProgressProblems != null) {
            for (DSAProblem p : inProgressProblems) {
                if (DSACurriculumService.toCanonicalCategory(p.getCategory()).equals(spec.category)) {
                    topicInProgress.add(p);
                }
            }
        }

        List<DSACurriculumService.CuratedProblem> unsolvedEasy = new ArrayList<>();
        List<DSACurriculumService.CuratedProblem> unsolvedMedium = new ArrayList<>();
        List<DSACurriculumService.CuratedProblem> unsolvedHard = new ArrayList<>();

        for (DSACurriculumService.CuratedProblem cp : spec.problems) {
            boolean already = false;
            for (DSAProblem up : topicSolved) {
                if (DSACurriculumService.matchesCuratedProblem(up, cp)) {
                    already = true;
                    break;
                }
            }
            if (!already) {
                for (DSAProblem up : topicInProgress) {
                    if (DSACurriculumService.matchesCuratedProblem(up, cp)) {
                        already = true;
                        break;
                    }
                }
            }
            if (!already) {
                if ("Easy".equalsIgnoreCase(cp.difficulty)) unsolvedEasy.add(cp);
                else if ("Hard".equalsIgnoreCase(cp.difficulty)) unsolvedHard.add(cp);
                else unsolvedMedium.add(cp);
            }
        }

        return new DsaTopicProgress(
                spec, easySolved, mediumSolved, hardSolved, topicSolved.size(), spec.problems.size(),
                unsolvedEasy, unsolvedMedium, unsolvedHard
        );
    }

    private List<Map<String, Object>> extractInProgressDsa(List<DSAProblem> dsaProblems) {
        List<Map<String, Object>> list = new ArrayList<>();
        if (dsaProblems == null) return list;
        for (DSAProblem p : dsaProblems) {
            if (p == null) continue;
            String st = p.getStatus() != null ? p.getStatus().trim() : "";
            if (!"In Progress".equalsIgnoreCase(st)) continue;
            String canonicalCategory = DSACurriculumService.toCanonicalCategory(p.getCategory());
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", p.getId());
            item.put("scope", "coding");
            item.put("name", p.getName());
            item.put("title", p.getName());
            item.put("category", canonicalCategory);
            item.put("topic", canonicalCategory);
            item.put("difficulty", p.getDifficulty() != null ? p.getDifficulty() : "Medium");
            item.put("platform", p.getPlatform() != null ? p.getPlatform() : "LeetCode");
            item.put("status", "In Progress");
            item.put("datePracticed", p.getDatePracticed() != null ? p.getDatePracticed() : "");
            item.put("notes", p.getNotes() != null ? p.getNotes() : "");
            item.put("targetPage", "coding");
            item.put("targetParam", canonicalCategory);
            list.add(item);
        }
        return list;
    }

    private List<Map<String, Object>> extractInProgressAptitude(List<AptitudeProblem> aptProblems) {
        List<Map<String, Object>> list = new ArrayList<>();
        if (aptProblems == null) return list;
        for (AptitudeProblem p : aptProblems) {
            if (p == null) continue;
            String st = p.getStatus() != null ? p.getStatus().trim() : "";
            if (!"In Progress".equalsIgnoreCase(st)) continue;
            String canonicalTopic = AptitudeScoringService.toCanonicalTopic(p.getTopic());
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", p.getId());
            item.put("scope", "aptitude");
            item.put("name", p.getTitle());
            item.put("title", p.getTitle());
            item.put("category", canonicalTopic);
            item.put("topic", p.getTopic() != null ? p.getTopic() : canonicalTopic);
            item.put("difficulty", p.getDifficulty() != null ? p.getDifficulty() : "Medium");
            item.put("platform", p.getPlatform() != null ? p.getPlatform() : "IndiaBIX");
            item.put("status", "In Progress");
            item.put("datePracticed", p.getDatePracticed() != null ? p.getDatePracticed() : "");
            item.put("notes", p.getNotes() != null ? p.getNotes() : "");
            item.put("targetPage", "aptitude");
            item.put("targetParam", canonicalTopic);
            list.add(item);
        }
        return list;
    }

    // =========================================================================
    // 2. APTITUDE RECOMMENDATIONS — SAME DIFFICULTY TARGETS & 3-TRACK PROGRESSION
    //    Targets per topic: Easy 3 (Compulsory), Medium 3 (Compulsory), Hard 2 (Optional)
    // =========================================================================
    private static final int APT_EASY_TARGET = 3;
    private static final int APT_MEDIUM_TARGET = 3;
    private static final int APT_HARD_TARGET = 2;

    private Map<String, Object> generateAptitudeRecommendation(List<AptitudeProblem> aptProblems,
                                                              Map<String, Integer> aptProgressMap,
                                                              Map<String, String> aptPrefs) {
        Map<String, String> prefs = aptPrefs != null ? aptPrefs : Collections.emptyMap();

        String[][] quantProgression = {
                {"Percentage", "Solve practice problems on percentage increase/decrease and base conversion."},
                {"Profit and Loss", "Solve problems on cost price, selling price, markup, and discount."},
                {"Time and Work", "Solve practice problems on unitary method and work-rate efficiency."},
                {"Pipes and Cisterns", "Solve fundamental problems on inlet and outlet flow rates."},
                {"Time, Speed and Distance", "Solve problems on relative speed, average speed, and time equations."},
                {"Problems on Trains", "Solve problems on stationary objects and moving opposite trains."},
                {"Ratio and Proportion", "Solve questions on ratio distribution and cross-multiplication."},
                {"Simple Interest", "Solve problems on principal, interest rate, and maturity periods."},
                {"Compound Interest", "Solve problems on compounding intervals and CI vs SI difference."},
                {"Averages", "Solve arithmetic mean, weighted average, and age calculation problems."},
                {"Mixture and Allegation", "Solve problems on rule of alligation and liquid mixture ratios."},
                {"Permutation and Combination", "Solve combinatorics questions on arrangements and selections."},
                {"Probability", "Solve questions on independent events, coin/dice, and cards."},
                {"Data Interpretation", "Solve questions on tables, bar charts, line graphs, and pie charts."}
        };

        String[][] logicalProgression = {
                {"Number and Letter Series", "Solve logical reasoning series and pattern completion questions."},
                {"Coding and Decoding", "Solve letter-shift, symbol coding, and alphanumeric substitution puzzles."},
                {"Blood Relations", "Solve family tree modeling and coded relationship questions."},
                {"Direction Sense", "Solve compass direction, distance offset, and turn sequence questions."},
                {"Seating Arrangement", "Solve linear rows and circular table seating arrangement problems."},
                {"Puzzles", "Solve floor puzzles, scheduling matrices, and attribute matching."},
                {"Syllogisms", "Solve deductive logic and Venn diagram syllogism questions."},
                {"Statement and Conclusion", "Solve questions on logical sufficiency, implicit assumptions, and conclusions."},
                {"Ranking and Order", "Solve position finding from left/right and overlapping candidate questions."}
        };

        String[][] verbalProgression = {
                {"Grammar & Sentence Correction", "Solve verbal ability error spotting and grammatical correction questions."},
                {"Vocabulary & Synonyms/Antonyms", "Practice high-frequency corporate test vocabulary and word pairs."},
                {"Sentence Completion", "Solve single and double-blank fillers testing contextual grammar."},
                {"Reading Comprehension", "Solve reading comprehension passages, inference extraction, and central themes."},
                {"Para Jumbles", "Reorder jumbled sentences into coherent logical paragraphs."},
                {"Error Detection", "Spot grammatical, contextual, and syntax errors in divided sentences."}
        };

        String[][][] allTracks = {quantProgression, logicalProgression, verbalProgression};
        String[] trackNames = {"Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"};

        List<Map<String, Object>> optionalHardAvailableItems = new ArrayList<>();
        for (int t = 0; t < allTracks.length; t++) {
            for (String[] step : allTracks[t]) {
                int[] counts = countSolvedAptitudeByDifficulty(step[0], aptProblems, aptProgressMap);
                if (counts[0] >= APT_EASY_TARGET && counts[1] >= APT_MEDIUM_TARGET && counts[2] < APT_HARD_TARGET) {
                    String canon = AptitudeScoringService.toCanonicalTopic(step[0]);
                    Map<String, Object> optItem = new LinkedHashMap<>();
                    optItem.put("item", step[0]);
                    optItem.put("topic", step[0]);
                    optItem.put("track", trackNames[t]);
                    optItem.put("hardSolved", counts[2]);
                    optItem.put("hardTarget", APT_HARD_TARGET);
                    optItem.put("remainingHard", APT_HARD_TARGET - counts[2]);
                    optItem.put("choice", prefs.getOrDefault(canon, prefs.getOrDefault(step[0], "")));
                    optionalHardAvailableItems.add(optItem);
                }
            }
        }

        Map<String, Object> quantRec = buildAptitudeTrackRecommendation(
                "rec_apt_quant", "Track 1: Quantitative Aptitude", "Quantitative Aptitude",
                quantProgression, logicalProgression[0][0], aptProblems, aptProgressMap, prefs, ""
        );
        if (quantRec != null) {
            quantRec.put("optionalHardAvailableItems", optionalHardAvailableItems);
            return quantRec;
        }

        Map<String, Object> logicalRec = buildAptitudeTrackRecommendation(
                "rec_apt_logical", "Track 2: Logical Reasoning", "Logical Reasoning",
                logicalProgression, verbalProgression[0][0], aptProblems, aptProgressMap, prefs, "Quantitative Mastered ✓ • "
        );
        if (logicalRec != null) {
            logicalRec.put("optionalHardAvailableItems", optionalHardAvailableItems);
            return logicalRec;
        }

        Map<String, Object> verbalRec = buildAptitudeTrackRecommendation(
                "rec_apt_verbal", "Track 3: Verbal Ability", "Verbal Ability",
                verbalProgression, null, aptProblems, aptProgressMap, prefs, "Quantitative & Logical Mastered ✓ • "
        );
        if (verbalRec != null) {
            verbalRec.put("optionalHardAvailableItems", optionalHardAvailableItems);
            return verbalRec;
        }

        // Wave 2: All 3 Aptitude tracks core-complete (3E+3M) — Optional Hard challenges (2/2 recommended)
        for (int t = 0; t < allTracks.length; t++) {
            for (String[] step : allTracks[t]) {
                int[] counts = countSolvedAptitudeByDifficulty(step[0], aptProblems, aptProgressMap);
                if (counts[2] < APT_HARD_TARGET) {
                    int remainingH = APT_HARD_TARGET - counts[2];
                    List<Map<String, Object>> tasks = buildAptitudeTargetTasks(step[0], counts[0], counts[1], counts[2]);
                    String reason = "All core Aptitude topics (Easy 3/3 and Medium 3/3) are complete! Optionally solve "
                            + remainingH + " Hard problem(s) in " + step[0] + " (" + trackNames[t] + ").";
                    Map<String, Object> optRec = buildRecommendation(
                            "rec_apt_hard_" + slug(step[0]),
                            "Aptitude Recommendations",
                            "aptitude",
                            "MEDIUM",
                            "Optional Hard Practice • " + trackNames[t],
                            step[0],
                            reason,
                            tasks,
                            "Core Aptitude Mastered (3E+3M) • Optional Hard: " + counts[2] + "/" + APT_HARD_TARGET,
                            "Optionally practise Hard problems in " + step[0] + " (" + counts[2] + "/" + APT_HARD_TARGET + ")",
                            step[0],
                            "Hard",
                            "Practice " + step[0],
                            "aptitude",
                            step[0]
                    );
                    attachAptitudeCounts(optRec, counts[0], counts[1], counts[2]);
                    optRec.put("optionalHardAvailableItems", optionalHardAvailableItems);
                    return optRec;
                }
            }
        }

        // All 3 Tracks + Optional Hard targets mastered -> Revision & Mocks
        List<Map<String, Object>> tasks = new ArrayList<>();
        tasks.add(buildTaskMap("Full-Length Placement Screening Mock — Mixed Quant, Logical & Verbal practice", "Placement Mock", "Medium", 1, 1, 0, true, false));
        tasks.add(buildTaskMap("Quantitative & Logical Revision — Revisit tricky word problems", "Quantitative Aptitude", "Hard", 2, 2, 0, true, true));

        Map<String, Object> mastery = buildRecommendation(
                "rec_apt_mastery",
                "Aptitude Recommendations",
                "aptitude",
                "MEDIUM",
                "Track 4: Mixed Revision",
                "Mixed Aptitude Revision",
                "All 3 Aptitude tracks have met Easy (3/3), Medium (3/3), and Hard (2/2) targets. Continue periodic mixed revision.",
                tasks,
                "All 3 Aptitude tracks mastered (Quantitative ✓ Logical ✓ Verbal ✓)",
                "Practice mixed placement screening sets",
                "Percentage",
                "Medium",
                "Open Aptitude Tracker",
                "aptitude",
                "Percentage"
        );
        attachAptitudeCounts(mastery, 3, 3, 2);
        mastery.put("optionalHardAvailableItems", optionalHardAvailableItems);
        return mastery;
    }

    private Map<String, Object> buildAptitudeTrackRecommendation(String recId,
                                                                 String priorityLabel,
                                                                 String trackName,
                                                                 String[][] progression,
                                                                 String fallbackNextTrackTopic,
                                                                 List<AptitudeProblem> aptProblems,
                                                                 Map<String, Integer> aptProgressMap,
                                                                 Map<String, String> prefs,
                                                                 String statusPrefix) {
        int completedTopics = 0;
        int totalTrackSolved = 0;

        for (String[] step : progression) {
            int[] c = countSolvedAptitudeByDifficulty(step[0], aptProblems, aptProgressMap);
            totalTrackSolved += (c[0] + c[1] + c[2]);
            if (c[0] >= APT_EASY_TARGET && c[1] >= APT_MEDIUM_TARGET) {
                completedTopics++;
            }
        }

        for (int i = 0; i < progression.length; i++) {
            String[] step = progression[i];
            int[] c = countSolvedAptitudeByDifficulty(step[0], aptProblems, aptProgressMap);
            int e = c[0], m = c[1], h = c[2];
            boolean coreDone = e >= APT_EASY_TARGET && m >= APT_MEDIUM_TARGET;
            String nextTopicName = (i + 1 < progression.length) ? progression[i + 1][0] : fallbackNextTrackTopic;

            if (!coreDone) {
                boolean needsEasy = e < APT_EASY_TARGET;
                String recDiff = needsEasy ? "Easy" : "Medium";
                int rem = needsEasy ? (APT_EASY_TARGET - e) : (APT_MEDIUM_TARGET - m);

                String reason;
                if (e == 0 && m == 0 && h == 0) {
                    reason = "Begin " + trackName + " topic " + step[0] + " by solving "
                            + APT_EASY_TARGET + " Easy and " + APT_MEDIUM_TARGET + " Medium problems: " + step[1];
                } else if (needsEasy) {
                    reason = "In " + step[0] + " (" + trackName + "), complete " + rem + " more Easy problem(s) ("
                            + e + "/" + APT_EASY_TARGET + " Easy, " + m + "/" + APT_MEDIUM_TARGET + " Medium completed). " + step[1];
                } else {
                    reason = "Easy target complete (" + e + "/" + APT_EASY_TARGET + ") in " + step[0]
                            + ". Solve " + rem + " more Medium problem(s) (" + m + "/" + APT_MEDIUM_TARGET
                            + " Medium completed) to finish core mastery. Hard (" + APT_HARD_TARGET + ") is optional.";
                }

                List<Map<String, Object>> tasks = buildAptitudeTargetTasks(step[0], e, m, h);
                String currentStatus = statusPrefix + trackName + ": " + completedTopics + " of " + progression.length
                        + " topics core-complete (3E+3M) • " + totalTrackSolved + " solved";
                String nextAction = "Practise " + step[0] + " (" + recDiff + " • Easy " + Math.min(e, 3) + "/3, Medium " + Math.min(m, 3) + "/3).";

                Map<String, Object> rec = buildRecommendation(
                        recId,
                        "Aptitude Recommendations",
                        "aptitude",
                        "HIGH",
                        priorityLabel,
                        step[0],
                        reason,
                        tasks,
                        currentStatus,
                        nextAction,
                        step[0],
                        recDiff,
                        "Practice " + step[0],
                        "aptitude",
                        step[0]
                );
                attachAptitudeCounts(rec, e, m, h);
                rec.put("afterCompletion", nextTopicName != null
                        ? "Once Easy (3/3) and Medium (3/3) are completed in " + step[0] + ", you can optionally try Hard practice or continue to " + nextTopicName + "."
                        : "Completing this finishes core topics in " + trackName + "!");
                return rec;
            }

            // Topic IS core-complete (3E + 3M)!
            if (h < APT_HARD_TARGET) {
                String canon = AptitudeScoringService.toCanonicalTopic(step[0]);
                String pref = prefs.getOrDefault(canon, prefs.get(step[0]));
                List<Map<String, Object>> tasks = buildAptitudeTargetTasks(step[0], e, m, h);
                String currentStatus = statusPrefix + trackName + ": " + completedTopics + " of " + progression.length
                        + " topics core-complete (3E+3M) • " + totalTrackSolved + " solved";

                if (pref == null || pref.isBlank()) {
                    String headline = "Great job! Your core practice target for " + step[0] + " is complete.";
                    String question = "Would you like to try the optional Hard problems before moving forward?";
                    String reason = headline + " " + question + " (Optional Hard progress: " + h + "/" + APT_HARD_TARGET + ").";
                    Map<String, Object> rec = buildRecommendation(
                            "rec_apt_decision_" + slug(step[0]),
                            "Aptitude Recommendations",
                            "aptitude",
                            "HIGH",
                            "Core Complete • " + priorityLabel,
                            step[0],
                            reason,
                            tasks,
                            currentStatus,
                            "Choose optional Hard practice or continue to " + (nextTopicName != null ? nextTopicName : "the next track"),
                            step[0],
                            "Hard",
                            "Practise Hard Problems",
                            "aptitude",
                            step[0]
                    );
                    attachAptitudeCounts(rec, e, m, h);
                    rec.put("needsHardDecision", true);
                    rec.put("completedItem", step[0]);
                    rec.put("promptHeadline", headline);
                    rec.put("promptQuestion", question);
                    rec.put("nextItem", nextTopicName);
                    rec.put("afterCompletion", nextTopicName != null
                            ? "You can try " + APT_HARD_TARGET + " optional Hard problems or move forward to " + nextTopicName + " now."
                            : "Continue to mixed practice anytime.");
                    return rec;
                } else if ("practice_hard".equalsIgnoreCase(pref)) {
                    int remainingH = APT_HARD_TARGET - h;
                    String reason = "Practising optional Hard problems in " + step[0] + " (" + h + "/" + APT_HARD_TARGET
                            + " completed, " + remainingH + " optional remaining). You can continue to "
                            + (nextTopicName != null ? nextTopicName : "the next topic") + " anytime.";
                    Map<String, Object> rec = buildRecommendation(
                            "rec_apt_hard_active_" + slug(step[0]),
                            "Aptitude Recommendations",
                            "aptitude",
                            "MEDIUM",
                            "Optional Hard Practice • " + priorityLabel,
                            step[0],
                            reason,
                            tasks,
                            currentStatus,
                            "Solve remaining optional Hard problems in " + step[0] + " (" + h + "/" + APT_HARD_TARGET + ")",
                            step[0],
                            "Hard",
                            "Practise Hard Problems (" + h + "/" + APT_HARD_TARGET + ")",
                            "aptitude",
                            step[0]
                    );
                    attachAptitudeCounts(rec, e, m, h);
                    rec.put("practicingOptionalHard", true);
                    rec.put("canContinueToNext", true);
                    rec.put("completedItem", step[0]);
                    rec.put("nextItem", nextTopicName);
                    rec.put("afterCompletion", nextTopicName != null
                            ? "Continue to " + nextTopicName + " whenever you're ready — Hard is optional."
                            : "Continue to mixed revision whenever you're ready.");
                    return rec;
                }
                // "continue" skips cleanly to the next eligible Aptitude topic
            }
        }

        return null;
    }

    private List<Map<String, Object>> buildAptitudeTargetTasks(String topicName, int e, int m, int h) {
        List<Map<String, Object>> tasks = new ArrayList<>();
        int eDone = Math.min(e, APT_EASY_TARGET);
        int mDone = Math.min(m, APT_MEDIUM_TARGET);
        int hDone = Math.min(h, APT_HARD_TARGET);
        tasks.add(buildTaskMap(topicName + " — Easy Problems (Compulsory)", topicName, "Easy", APT_EASY_TARGET, eDone, APT_EASY_TARGET - eDone, e >= APT_EASY_TARGET, false));
        tasks.add(buildTaskMap(topicName + " — Medium Problems (Compulsory)", topicName, "Medium", APT_MEDIUM_TARGET, mDone, APT_MEDIUM_TARGET - mDone, m >= APT_MEDIUM_TARGET, false));
        tasks.add(buildTaskMap(topicName + " — Hard Problems (Optional)", topicName, "Hard", APT_HARD_TARGET, hDone, APT_HARD_TARGET - hDone, h >= APT_HARD_TARGET, true));
        return tasks;
    }

    private void attachAptitudeCounts(Map<String, Object> rec, int e, int m, int h) {
        rec.put("easySolved", e);
        rec.put("mediumSolved", m);
        rec.put("hardSolved", h);
        rec.put("easyTarget", APT_EASY_TARGET);
        rec.put("mediumTarget", APT_MEDIUM_TARGET);
        rec.put("hardTarget", APT_HARD_TARGET);
    }

    // =========================================================================
    // 3. CORE CS / THEORY RECOMMENDATIONS — QUIZ-AWARE ACROSS 14 SUBJECTS (82 TOPICS)
    // =========================================================================
    @SuppressWarnings("unchecked")
    private Map<String, Object> generateCoreCsRecommendation(String userId, Set<String> completedTopicIds) {
        List<CoreSubject> subjects = coreSubjectService.getSubjects();
        int totalSubjectsCount = subjects.size();

        List<CoreTopicSelection> incompleteTopics = new ArrayList<>();
        int totalCompletedCount = 0;
        int totalCurriculumTopics = 0;

        for (CoreSubject sub : subjects) {
            for (CoreTopic t : sub.getTopics()) {
                totalCurriculumTopics++;
                boolean isCompleted = completedTopicIds != null && completedTopicIds.contains(t.getId());
                if (isCompleted) {
                    totalCompletedCount++;
                } else {
                    incompleteTopics.add(new CoreTopicSelection(sub.getId(), sub.getName(), t.getId(), t.getName(), t.getDescription()));
                }
            }
        }

        // Inspect actual Core CS Quiz attempts to adapt recommendations dynamically
        List<QuizAttempt> attempts = quizRepository != null ? quizRepository.getAttemptsByUser(userId) : Collections.emptyList();
        Map<String, TopicQuizStats> quizStatsByTarget = new LinkedHashMap<>();

        for (QuizAttempt a : attempts) {
            if (!"core_cs".equalsIgnoreCase(a.getType())) continue;
            String targetKey = a.getTopicId();
            if (targetKey == null || targetKey.isBlank() || "core_cs".equalsIgnoreCase(targetKey)) continue;

            // Validate targetKey matches a real subject or topic in our 14-subject curriculum
            CoreTopic knownTopic = coreSubjectService.getTopicById(targetKey);
            CoreSubject knownSub = coreSubjectService.getSubjectById(targetKey);
            if (knownTopic == null && knownSub == null) continue;

            String displayName = knownTopic != null
                    ? (coreSubjectService.getSubjectById(knownTopic.getSubjectId()) != null
                        ? coreSubjectService.getSubjectById(knownTopic.getSubjectId()).getName() + " — " + knownTopic.getName()
                        : knownTopic.getName())
                    : knownSub.getName();

            TopicQuizStats st = quizStatsByTarget.computeIfAbsent(targetKey, k -> new TopicQuizStats(targetKey, displayName));
            int pct = a.getTotalQuestions() > 0 ? (int) Math.round(((double) a.getScore() / a.getTotalQuestions()) * 100) : 0;
            st.recordAttempt(a.getScore(), a.getTotalQuestions(), pct, a.getDifficulty());

            if (a.getDetailsJson() != null && !a.getDetailsJson().isBlank()) {
                try {
                    List<Object> items = SimpleJson.parseArray(a.getDetailsJson());
                    for (Object obj : items) {
                        if (obj instanceof Map) {
                            Map<String, Object> m = (Map<String, Object>) obj;
                            String diff = QuizQuestion.normalizeDifficulty(String.valueOf(m.getOrDefault("diff", "Medium")));
                            boolean ok = ((Number) m.getOrDefault("ok", 0)).intValue() == 1;
                            st.recordQuestionOutcome(diff, ok);
                        }
                    }
                } catch (Exception ignored) {}
            }
        }

        // Priority 1: Repeated wrong answers or low accuracy (< 60%) on a quizzed topic/subject -> Recommend Revision
        TopicQuizStats weakTarget = null;
        for (TopicQuizStats st : quizStatsByTarget.values()) {
            if (st.latestPercent < 60 || st.incorrect >= 4) {
                if (st.overallAccuracy < 65) {
                    weakTarget = st;
                    break;
                }
            }
        }
        if (weakTarget != null) {
            String title = "Revise Core CS Quiz Mistakes: " + weakTarget.displayName + " (" + weakTarget.overallAccuracy + "% accuracy)";
            List<Map<String, Object>> tasks = new ArrayList<>();
            tasks.add(buildTaskMap("Review concepts & explanations for " + weakTarget.displayName + " (" + weakTarget.incorrect + " missed answers)", weakTarget.targetId, "Easy", Math.max(5, weakTarget.incorrect), weakTarget.correct, weakTarget.incorrect, false));
            tasks.add(buildTaskMap("Retake a focused Easy/Medium quiz on " + weakTarget.displayName + " aiming for >= 70%", weakTarget.targetId, "Medium", 1, 0, 1, false));
            if (!incompleteTopics.isEmpty()) {
                CoreTopicSelection next = incompleteTopics.get(0);
                tasks.add(buildTaskMap("Then continue syllabus: " + next.subjectName + " — " + next.topicName, next.topicName, "Study", 1, 0, 1, false));
            }
            return buildRecommendation(
                    "rec_core_quiz_revise",
                    "Core CS / Theory Recommendations",
                    "core_cs",
                    "HIGH",
                    "Quiz Revision Needed",
                    title,
                    "Repeated missed questions detected in " + weakTarget.displayName + ". Revise missed concepts and retake the quiz before advancing.",
                    tasks,
                    totalCompletedCount + " of " + totalCurriculumTopics + " topics completed (" + totalSubjectsCount + " subjects) • Quiz accuracy: " + weakTarget.overallAccuracy + "%",
                    title,
                    weakTarget.targetId,
                    "Easy",
                    "Retake " + weakTarget.displayName + " Quiz",
                    "quiz",
                    weakTarget.targetId
            );
        }

        // Priority 2: Fundamentals / Easy mastered (>= 75% on Easy, no Medium yet) -> Step up to Medium
        TopicQuizStats readyForMedium = null;
        TopicQuizStats readyForHard = null;
        for (TopicQuizStats st : quizStatsByTarget.values()) {
            if (st.easyAttempted >= 3 && st.easyAccuracy() >= 75 && st.mediumAttempted == 0 && readyForMedium == null) {
                readyForMedium = st;
            } else if (st.mediumAttempted >= 3 && st.mediumAccuracy() >= 75 && st.hardAttempted == 0 && readyForHard == null) {
                readyForHard = st;
            }
        }

        if (readyForMedium != null) {
            String title = "Level Up to Medium Quiz: " + readyForMedium.displayName + " (" + readyForMedium.easyAccuracy() + "% Easy accuracy)";
            List<Map<String, Object>> tasks = new ArrayList<>();
            tasks.add(buildTaskMap("Fundamentals verified in " + readyForMedium.displayName + " — tackle Medium application/output questions", readyForMedium.targetId, "Medium", 5, 0, 5, false));
            if (!incompleteTopics.isEmpty()) {
                CoreTopicSelection next = incompleteTopics.get(0);
                tasks.add(buildTaskMap(next.subjectName + " — " + next.topicName + ": " + next.topicDesc, next.topicName, "Study", 1, 0, 1, false));
            }
            return buildRecommendation(
                    "rec_core_quiz_medium",
                    "Core CS / Theory Recommendations",
                    "core_cs",
                    "HIGH",
                    "Quiz Progression: Medium",
                    title,
                    "Strong Easy fundamentals in " + readyForMedium.displayName + ". Advance to Medium conceptual, code-output, and SQL questions.",
                    tasks,
                    totalCompletedCount + " of " + totalCurriculumTopics + " topics completed across " + totalSubjectsCount + " subjects",
                    title,
                    readyForMedium.targetId,
                    "Medium",
                    "Take Medium Quiz",
                    "quiz",
                    readyForMedium.targetId
            );
        }

        if (readyForHard != null) {
            String title = "Challenge Yourself with Hard Questions: " + readyForHard.displayName + " (" + readyForHard.mediumAccuracy() + "% Medium accuracy)";
            List<Map<String, Object>> tasks = new ArrayList<>();
            tasks.add(buildTaskMap("Solve Hard interview scenarios & edge-case traps in " + readyForHard.displayName, readyForHard.targetId, "Hard", 5, 0, 5, false));
            if (!incompleteTopics.isEmpty()) {
                CoreTopicSelection next = incompleteTopics.get(0);
                tasks.add(buildTaskMap(next.subjectName + " — " + next.topicName + ": " + next.topicDesc, next.topicName, "Study", 1, 0, 1, false));
            }
            return buildRecommendation(
                    "rec_core_quiz_hard",
                    "Core CS / Theory Recommendations",
                    "core_cs",
                    "MEDIUM",
                    "Quiz Mastery: Hard",
                    title,
                    "Your Medium quiz performance shows strong readiness in " + readyForHard.displayName + ". Practice Hard placement scenarios.",
                    tasks,
                    totalCompletedCount + " of " + totalCurriculumTopics + " topics completed across " + totalSubjectsCount + " subjects",
                    title,
                    readyForHard.targetId,
                    "Hard",
                    "Take Hard Quiz",
                    "quiz",
                    readyForHard.targetId
            );
        }

        // If all topics are completed:
        if (incompleteTopics.isEmpty()) {
            List<Map<String, Object>> tasks = new ArrayList<>();
            tasks.add(buildTaskMap("All " + totalCurriculumTopics + " Core CS topics completed! Take Hard mixed quizzes across all 14 subjects.", "core_cs", "Hard", totalCurriculumTopics, totalCurriculumTopics, 0, true));
            tasks.add(buildTaskMap("SQL & Database Practical Concepts — Practice window functions & EXPLAIN tuning quizzes.", "sql_prac", "Medium", 1, 0, 1, false));
            tasks.add(buildTaskMap("Java / C++ / Web Tech — Test code-output & security scenarios.", "java", "Medium", 1, 0, 1, false));

            String primaryDirective = "All " + totalCurriculumTopics + " Core CS curriculum topics completed! Maintain peak recall with mixed placement quizzes.";
            return buildRecommendation(
                    "rec_core_complete",
                    "Core CS / Theory Recommendations",
                    "core_cs",
                    "MEDIUM",
                    "Curriculum Complete",
                    primaryDirective,
                    primaryDirective,
                    tasks,
                    totalCurriculumTopics + " of " + totalCurriculumTopics + " topics completed across " + totalSubjectsCount + " subjects (100%)",
                    primaryDirective,
                    "core_cs",
                    "Hard",
                    "Take Full Core CS Quiz",
                    "quiz",
                    "core_cs"
            );
        }

        // Default: First incomplete topic in the 14-subject curriculum + take topic quiz to unlock completion
        CoreTopicSelection active = incompleteTopics.get(0);
        String primaryDirective = "Next: " + active.subjectName + " — Study & Quiz " + active.topicName + ".";
        String actionText = "Next: " + active.subjectName + " — " + active.topicName + ": " + active.topicDesc + " Score >= 70% on a 5+ question topic quiz to mark it mastered.";

        List<Map<String, Object>> tasks = new ArrayList<>();
        tasks.add(buildTaskMap(active.subjectName + " — " + active.topicName + ": " + active.topicDesc, active.topicId, "Easy", 1, 0, 1, false));

        if (incompleteTopics.size() > 1) {
            CoreTopicSelection next1 = incompleteTopics.get(1);
            tasks.add(buildTaskMap(next1.subjectName + " — " + next1.topicName + ": " + next1.topicDesc, next1.topicId, "Study", 1, 0, 1, false));
        }

        if (incompleteTopics.size() > 2) {
            CoreTopicSelection next2 = incompleteTopics.get(2);
            tasks.add(buildTaskMap(next2.subjectName + " — " + next2.topicName + ": " + next2.topicDesc, next2.topicId, "Study", 1, 0, 1, false));
        }

        return buildRecommendation(
                "rec_core_curriculum",
                "Core CS / Theory Recommendations",
                "core_cs",
                "HIGH",
                "Next Curriculum Step",
                primaryDirective,
                actionText,
                tasks,
                totalCompletedCount + " of " + totalCurriculumTopics + " topics completed (" + totalSubjectsCount + " subjects • Current: " + active.subjectName + ")",
                actionText,
                active.topicName,
                "Easy",
                "Quiz " + active.topicName,
                "quiz",
                active.topicId
        );
    }

    private static class TopicQuizStats {
        final String targetId;
        final String displayName;
        int attempts = 0;
        int attempted = 0;
        int correct = 0;
        int incorrect = 0;
        int latestPercent = -1;
        int overallAccuracy = 0;
        int easyAttempted = 0, easyCorrect = 0;
        int mediumAttempted = 0, mediumCorrect = 0;
        int hardAttempted = 0, hardCorrect = 0;

        TopicQuizStats(String targetId, String displayName) {
            this.targetId = targetId;
            this.displayName = displayName;
        }

        void recordAttempt(int score, int total, int pct, String diff) {
            attempts++;
            attempted += total;
            correct += score;
            incorrect += Math.max(0, total - score);
            if (latestPercent < 0) latestPercent = pct;
            overallAccuracy = attempted > 0 ? (int) Math.round(((double) correct / attempted) * 100) : 0;
            if (diff != null && !"ALL".equalsIgnoreCase(diff)) {
                String nd = QuizQuestion.normalizeDifficulty(diff);
                if ("Easy".equals(nd) && easyAttempted == 0) {
                    easyAttempted += total;
                    easyCorrect += score;
                } else if ("Medium".equals(nd) && mediumAttempted == 0) {
                    mediumAttempted += total;
                    mediumCorrect += score;
                } else if ("Hard".equals(nd) && hardAttempted == 0) {
                    hardAttempted += total;
                    hardCorrect += score;
                }
            }
        }

        void recordQuestionOutcome(String diff, boolean ok) {
            if ("Easy".equals(diff)) {
                easyAttempted++;
                if (ok) easyCorrect++;
            } else if ("Medium".equals(diff)) {
                mediumAttempted++;
                if (ok) mediumCorrect++;
            } else if ("Hard".equals(diff)) {
                hardAttempted++;
                if (ok) hardCorrect++;
            }
        }

        int easyAccuracy() { return easyAttempted > 0 ? (int) Math.round(((double) easyCorrect / easyAttempted) * 100) : 0; }
        int mediumAccuracy() { return mediumAttempted > 0 ? (int) Math.round(((double) mediumCorrect / mediumAttempted) * 100) : 0; }
    }

    // =========================================================================
    // HELPER METHODS & DATA STRUCTURES
    // =========================================================================
    private boolean isCompletedDsa(DSAProblem p) {
        if (p == null) return false;
        String s = p.getStatus();
        return s == null || "Completed".equalsIgnoreCase(s.trim());
    }

    private int[] countSolvedAptitudeByDifficulty(String topicName, List<AptitudeProblem> aptProblems, Map<String, Integer> aptProgressMap) {
        if (topicName == null) return new int[]{0, 0, 0};
        int easy = 0;
        int medium = 0;
        int hard = 0;
        String canonicalTarget = AptitudeScoringService.toCanonicalTopic(topicName);

        Map<String, AptitudeProblem> uniqueMap = new LinkedHashMap<>();
        if (aptProblems != null) {
            for (AptitudeProblem p : aptProblems) {
                if (p == null) continue;
                String status = p.getStatus();
                if (status != null && !"Completed".equalsIgnoreCase(status.trim())) continue;
                String titleKey = p.getTitle() != null ? p.getTitle().trim().toLowerCase() : "";
                String topicKey = p.getTopic() != null ? p.getTopic().trim().toLowerCase() : "";
                String key = titleKey.isEmpty() ? (p.getId() != null ? p.getId() : UUID.randomUUID().toString()) : (titleKey + "::" + topicKey);
                uniqueMap.putIfAbsent(key, p);
            }
        }

        for (AptitudeProblem p : uniqueMap.values()) {
            if (p.getTopic() == null) continue;
            String canonicalProblemTopic = AptitudeScoringService.toCanonicalTopic(p.getTopic());
            if (canonicalProblemTopic.equalsIgnoreCase(canonicalTarget)) {
                String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
                if ("Easy".equalsIgnoreCase(diff)) easy++;
                else if ("Hard".equalsIgnoreCase(diff)) hard++;
                else medium++;
            }
        }

        // Preserve legacy aptitudeProgress counts without losing historical credit
        int legacy = 0;
        if (aptProgressMap != null) {
            for (Map.Entry<String, Integer> entry : aptProgressMap.entrySet()) {
                if (entry.getValue() == null || entry.getValue() <= 0) continue;
                String canonicalKey = AptitudeScoringService.toCanonicalTopic(entry.getKey());
                if (canonicalKey.equalsIgnoreCase(canonicalTarget)) {
                    legacy += entry.getValue();
                }
            }
        }
        if (legacy > 0) {
            int addEasy = Math.min(APT_EASY_TARGET - Math.min(APT_EASY_TARGET, easy), legacy);
            easy += addEasy;
            medium += Math.max(0, legacy - addEasy);
        }

        return new int[]{easy, medium, hard};
    }

    private Map<String, Object> buildTaskMap(String text, String topic, String difficulty,
                                            int targetCount, int completedCount, int remainingCount,
                                            boolean isCompleted) {
        return buildTaskMap(text, topic, difficulty, targetCount, completedCount, remainingCount, isCompleted, false);
    }

    private Map<String, Object> buildTaskMap(String text, String topic, String difficulty,
                                            int targetCount, int completedCount, int remainingCount,
                                            boolean isCompleted, boolean optional) {
        Map<String, Object> m = new LinkedHashMap<>();
        String statusSuffix = isCompleted
                ? " (Completed ✓)"
                : optional
                ? " (Optional — skip anytime)"
                : " (" + completedCount + " of " + targetCount + " completed — " + remainingCount + " remaining)";
        m.put("text", text + statusSuffix);
        m.put("title", text + statusSuffix);
        m.put("topic", topic);
        if (difficulty != null) m.put("difficulty", difficulty);
        m.put("targetCount", targetCount);
        m.put("completedCount", completedCount);
        m.put("remainingCount", remainingCount);
        m.put("isCompleted", isCompleted);
        m.put("optional", optional);
        return m;
    }

    private Map<String, Object> buildRecommendation(String id, String category, String type,
                                                   String priority, String priorityLabel, String title,
                                                   String actionText, List<Map<String, Object>> tasks,
                                                   String currentStatus, String nextAction, String topic,
                                                   String suggestedDifficulty, String actionLabel,
                                                   String targetPage, String targetParam) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("id", id);
        r.put("category", category);
        r.put("type", type);
        r.put("priority", priority);
        r.put("priorityLabel", priorityLabel);
        r.put("title", title);
        r.put("reason", actionText);
        r.put("actionText", actionText);
        r.put("tasks", tasks);
        r.put("currentStatus", currentStatus);
        r.put("nextAction", nextAction);
        r.put("topic", topic);
        if (suggestedDifficulty != null) r.put("suggestedDifficulty", suggestedDifficulty);
        r.put("actionLabel", actionLabel);
        r.put("targetPage", targetPage);
        r.put("targetParam", targetParam);
        return r;
    }

    private static class DsaTopicProgress {
        final DSACurriculumService.TopicSpec spec;
        final int easySolved;
        final int mediumSolved;
        final int hardSolved;
        final int totalSolvedInTopic;
        final int availableProblemsCount;
        final List<DSACurriculumService.CuratedProblem> unsolvedEasy;
        final List<DSACurriculumService.CuratedProblem> unsolvedMedium;
        final List<DSACurriculumService.CuratedProblem> unsolvedHard;

        DsaTopicProgress(DSACurriculumService.TopicSpec spec, int easySolved, int mediumSolved, int hardSolved,
                         int totalSolvedInTopic, int availableProblemsCount,
                         List<DSACurriculumService.CuratedProblem> unsolvedEasy,
                         List<DSACurriculumService.CuratedProblem> unsolvedMedium,
                         List<DSACurriculumService.CuratedProblem> unsolvedHard) {
            this.spec = spec;
            this.easySolved = easySolved;
            this.mediumSolved = mediumSolved;
            this.hardSolved = hardSolved;
            this.totalSolvedInTopic = totalSolvedInTopic;
            this.availableProblemsCount = availableProblemsCount;
            this.unsolvedEasy = unsolvedEasy;
            this.unsolvedMedium = unsolvedMedium;
            this.unsolvedHard = unsolvedHard;
        }
    }

    private static class SyllabusTopicStatus {
        final String topicName;
        final String topicDesc;
        final int target;
        final int solved;
        final int remaining;

        SyllabusTopicStatus(String topicName, String topicDesc, int target, int solved, int remaining) {
            this.topicName = topicName;
            this.topicDesc = topicDesc;
            this.target = target;
            this.solved = solved;
            this.remaining = remaining;
        }
    }

    private static class CoreTopicSelection {
        final String subjectId;
        final String subjectName;
        final String topicId;
        final String topicName;
        final String topicDesc;

        CoreTopicSelection(String subjectId, String subjectName, String topicId, String topicName, String topicDesc) {
            this.subjectId = subjectId;
            this.subjectName = subjectName;
            this.topicId = topicId;
            this.topicName = topicName;
            this.topicDesc = topicDesc;
        }
    }
}
