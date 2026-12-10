package service;

import model.AptitudeProblem;
import model.AptitudeTopic;
import repository.AptitudeProblemRepository;
import repository.ProgressRepository;

import java.util.*;

public class AptitudeService {
    private final ProgressRepository progressRepository;
    private final AptitudeProblemRepository aptitudeProblemRepository;
    private final AptitudeScoringService aptitudeScoringService;
    private StreakService streakService;
    private final List<AptitudeTopic> topics = new ArrayList<>();
    private final Map<String, AptitudeTopic> topicMap = new HashMap<>();

    public AptitudeService(ProgressRepository progressRepository, AptitudeProblemRepository aptitudeProblemRepository) {
        this(progressRepository, aptitudeProblemRepository, new AptitudeScoringService());
    }

    public AptitudeService(ProgressRepository progressRepository,
                           AptitudeProblemRepository aptitudeProblemRepository,
                           AptitudeScoringService aptitudeScoringService) {
        this.progressRepository = progressRepository;
        this.aptitudeProblemRepository = aptitudeProblemRepository;
        this.aptitudeScoringService = aptitudeScoringService != null ? aptitudeScoringService : new AptitudeScoringService();
        initTopics();
    }

    public void setStreakService(StreakService streakService) {
        this.streakService = streakService;
    }

    private void initTopics() {
        // --- 1. Quantitative Aptitude ---
        add("apt_numbers", "Numbers", "Classification of numbers, place values, prime numbers, unit digits, and remainders.", "Quantitative Aptitude", "IndiaBIX Number System", "https://www.indiabix.com/aptitude/numbers/");
        add("apt_hcf_lcm", "HCF and LCM", "Highest Common Factor, Least Common Multiple, co-primes, and product property formulas.", "Quantitative Aptitude", "IndiaBIX HCF and LCM", "https://www.indiabix.com/aptitude/hcf-and-lcm/");
        add("apt_simplification", "Simplification", "BODMAS rule, fractions, decimals, square roots, surds, and algebraic expressions.", "Quantitative Aptitude", "IndiaBIX Simplification", "https://www.indiabix.com/aptitude/simplification/");
        add("apt_percentage", "Percentage", "Percentage increase/decrease, successive percentage changes, and base population problems.", "Quantitative Aptitude", "IndiaBIX Percentage", "https://www.indiabix.com/aptitude/percentage/");
        add("apt_profit_loss", "Profit and Loss", "Cost price, selling price, marked price, discount formulas, and false weight calculations.", "Quantitative Aptitude", "IndiaBIX Profit and Loss", "https://www.indiabix.com/aptitude/profit-and-loss/");
        add("apt_simple_int", "Simple Interest", "Principal, rate of interest, time period, maturity amount, and rate comparison.", "Quantitative Aptitude", "IndiaBIX Simple Interest", "https://www.indiabix.com/aptitude/simple-interest/");
        add("apt_compound_int", "Compound Interest", "Compounding annually, half-yearly, quarterly, difference between CI and SI.", "Quantitative Aptitude", "IndiaBIX Compound Interest", "https://www.indiabix.com/aptitude/compound-interest/");
        add("apt_ratio_prop", "Ratio and Proportion", "Direct, inverse proportions, mean proportion, duplicate ratios, and compounding.", "Quantitative Aptitude", "IndiaBIX Ratio and Proportion", "https://www.indiabix.com/aptitude/ratio-and-proportion/");
        add("apt_averages", "Averages", "Arithmetic mean, weighted average, speed average, age calculation problems.", "Quantitative Aptitude", "IndiaBIX Averages", "https://www.indiabix.com/aptitude/average/");
        add("apt_mix_all", "Mixture and Allegation", "Rule of alligation, mean price, repeated dilution, and liquid mixture ratios.", "Quantitative Aptitude", "IndiaBIX Alligation or Mixture", "https://www.indiabix.com/aptitude/alligation-or-mixture/");
        add("apt_time_work", "Time and Work", "Individual work efficiency, work equivalence, wages distribution, and alternate work days.", "Quantitative Aptitude", "IndiaBIX Time and Work", "https://www.indiabix.com/aptitude/time-and-work/");
        add("apt_pipes_cist", "Pipes and Cisterns", "Inlet and outlet filling/emptying rates, combined pipe efficiency, and leakage problems.", "Quantitative Aptitude", "IndiaBIX Pipes and Cistern", "https://www.indiabix.com/aptitude/pipes-and-cistern/");
        add("apt_speed_dist", "Time, Speed and Distance", "Average speed, relative speed, circular tracks, and time-distance equations.", "Quantitative Aptitude", "IndiaBIX Time and Distance", "https://www.indiabix.com/aptitude/time-and-distance/");
        add("apt_trains", "Problems on Trains", "Train crossing stationary posts, platforms, bridges, and trains moving in opposite/same direction.", "Quantitative Aptitude", "IndiaBIX Problems on Trains", "https://www.indiabix.com/aptitude/problems-on-trains/");
        add("apt_boats", "Boats and Streams", "Upstream and downstream speed calculations, still water velocity, and river currents.", "Quantitative Aptitude", "IndiaBIX Boats and Streams", "https://www.indiabix.com/aptitude/boats-and-streams/");
        add("apt_perm_comb", "Permutation and Combination", "Fundamental counting principles, arrangement of letters/numbers, and committee selection.", "Quantitative Aptitude", "IndiaBIX Permutation and Combination", "https://www.indiabix.com/aptitude/permutation-and-combination/");
        add("apt_probability", "Probability", "Sample space, independent events, conditional probability, card draws, and dice throws.", "Quantitative Aptitude", "IndiaBIX Probability", "https://www.indiabix.com/aptitude/probability/");
        add("apt_mensuration", "Mensuration", "Perimeter, area, volume, surface area of circles, triangles, spheres, cylinders, and cubes.", "Quantitative Aptitude", "IndiaBIX Area", "https://www.indiabix.com/aptitude/area/");
        add("apt_di", "Data Interpretation", "Tables, bar charts, line graphs, and pie charts analysis for placement assessments.", "Quantitative Aptitude", "IndiaBIX Data Interpretation", "https://www.indiabix.com/data-interpretation/");
        add("apt_divisibility", "Divisibility", "Divisibility rules for numbers (2 through 19), prime factorization, and remainder theorems.", "Quantitative Aptitude", "Hitbullseye Divisibility Rules", "https://www.hitbullseye.com/Divisibility-Rules.php");
        add("apt_series", "Series and Progression", "Arithmetic Progression (AP), Geometric Progression (GP), Harmonic Progression, and sum formulas.", "Quantitative Aptitude", "GeeksforGeeks AP and GP", "https://www.geeksforgeeks.org/arithmetic-progression/");
        add("apt_rel_func", "Relations and Functions", "Domain, range, reflexive, symmetric, transitive relations, and function mappings.", "Quantitative Aptitude", "GeeksforGeeks Relations and Functions", "https://www.geeksforgeeks.org/relations-and-functions/");

        // --- 2. Logical and Analytical Reasoning ---
        add("apt_log_series", "Number and Letter Series", "Identifying numerical, alphabetic, and alphanumeric continuation patterns.", "Logical and Analytical Reasoning", "IndiaBIX Number Series", "https://www.indiabix.com/logical-reasoning/number-series/");
        add("apt_log_coding", "Coding and Decoding", "Letter-shifting, symbol coding, substitution ciphers, and conditional code rules.", "Logical and Analytical Reasoning", "IndiaBIX Coding Decoding", "https://www.indiabix.com/verbal-reasoning/coding-and-decoding/");
        add("apt_log_blood", "Blood Relations", "Family tree modeling, generation mapping, coded relations, and deciphering portraits.", "Logical and Analytical Reasoning", "IndiaBIX Blood Relation Test", "https://www.indiabix.com/verbal-reasoning/blood-relation-test/");
        add("apt_log_direction", "Direction Sense", "Compass directions, distance offsets, shadow angles, and turn sequences.", "Logical and Analytical Reasoning", "IndiaBIX Direction Sense Test", "https://www.indiabix.com/verbal-reasoning/direction-sense-test/");
        add("apt_log_seating", "Seating Arrangement", "Linear rows, bidirectional rows, circular tables, and concentric polygon seating.", "Logical and Analytical Reasoning", "IndiaBIX Seating Arrangement", "https://www.indiabix.com/verbal-reasoning/seating-arrangement/");
        add("apt_log_puzzles", "Puzzles", "Floor puzzles, scheduling matrices, box stacking, and multi-attribute matching.", "Logical and Analytical Reasoning", "IndiaBIX Puzzle Test", "https://www.indiabix.com/verbal-reasoning/puzzle-test/");
        add("apt_log_syllogism", "Syllogisms", "Venn diagrams, standard premise deductions, Possibility vs Definite cases.", "Logical and Analytical Reasoning", "IndiaBIX Syllogism", "https://www.indiabix.com/verbal-reasoning/syllogism/");
        add("apt_log_statement", "Statement and Conclusion", "Logical sufficiency, implicit assumptions, arguments, and course of action.", "Logical and Analytical Reasoning", "IndiaBIX Statement and Conclusion", "https://www.indiabix.com/verbal-reasoning/statement-and-conclusion/");
        add("apt_log_ranking", "Ranking and Order", "Position finding from left/right, overlapping candidates, and total count determination.", "Logical and Analytical Reasoning", "GeeksforGeeks Ranking and Order", "https://www.geeksforgeeks.org/order-and-ranking/");
        add("apt_log_analogy", "Analogy", "Word relationship pairs, numerical patterns, and symbolic correspondence.", "Logical and Analytical Reasoning", "IndiaBIX Analogy", "https://www.indiabix.com/logical-reasoning/analogies/");
        add("apt_log_classification", "Classification", "Odd one out identification across words, numbers, and letter clusters.", "Logical and Analytical Reasoning", "IndiaBIX Classification", "https://www.indiabix.com/verbal-reasoning/classification/");

        // --- 3. Verbal Ability ---
        add("apt_verb_grammar", "Grammar & Sentence Correction", "Subject-verb agreement, tenses, prepositions, modifiers, and parallelism.", "Verbal Ability", "IndiaBIX Sentence Correction", "https://www.indiabix.com/verbal-ability/sentence-correction/");
        add("apt_verb_vocab", "Vocabulary & Synonyms/Antonyms", "Contextual word definitions, high-frequency corporate test vocabulary.", "Verbal Ability", "IndiaBIX Synonyms", "https://www.indiabix.com/verbal-ability/synonyms/");
        add("apt_verb_sentcomp", "Sentence Completion", "Single and double-blank fillers testing grammar and contextual comprehension.", "Verbal Ability", "IndiaBIX Sentence Completion", "https://www.indiabix.com/verbal-ability/sentence-completion/");
        add("apt_verb_rc", "Reading Comprehension", "Passage tone analysis, inference extraction, central themes, and detail lookup.", "Verbal Ability", "IndiaBIX Comprehension", "https://www.indiabix.com/verbal-ability/comprehension/");
        add("apt_verb_parajumble", "Para Jumbles", "Reordering jumbled sentences into coherent logical paragraphs.", "Verbal Ability", "IndiaBIX Paragraph Formation", "https://www.indiabix.com/verbal-ability/paragraph-formation/");
        add("apt_verb_errordetect", "Error Detection", "Spotting grammatical, contextual, and syntax errors in divided sentence fragments.", "Verbal Ability", "IndiaBIX Spotting Errors", "https://www.indiabix.com/verbal-ability/spotting-errors/");
    }

    private void add(String id, String name, String desc, String category, String refTitle, String refUrl) {
        AptitudeTopic t = new AptitudeTopic(id, name, desc, category, refTitle, refUrl);
        topics.add(t);
        topicMap.put(id, t);
    }

    public List<AptitudeProblem> getUserProblems(String userId) {
        return aptitudeProblemRepository.findByUserId(userId);
    }

    public AptitudeProblem addProblem(String userId, String title, String topic, String difficulty, String platform, String notes, String datePracticed, String status) {
        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Problem Name is required");
        }
        if (topic == null || topic.trim().isEmpty()) {
            throw new IllegalArgumentException("Topic is required");
        }
        if (difficulty == null || difficulty.trim().isEmpty()) {
            throw new IllegalArgumentException("Difficulty is required");
        }
        String cleanDifficulty = normalizeDifficulty(difficulty);
        if (cleanDifficulty == null) {
            throw new IllegalArgumentException("Difficulty must be Easy, Medium, or Hard");
        }
        if (platform == null || platform.trim().isEmpty()) {
            throw new IllegalArgumentException("Platform is required");
        }
        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException("Status is required");
        }
        if (datePracticed == null || datePracticed.trim().isEmpty()) {
            throw new IllegalArgumentException("Date Solved is required");
        }

        String cleanNotes = notes != null ? notes : "";
        String id = "apt_prob_" + UUID.randomUUID().toString().substring(0, 8);
        AptitudeProblem p = new AptitudeProblem(id, userId, title.trim(), topic.trim(), cleanDifficulty, platform.trim(), cleanNotes, datePracticed.trim(), status.trim());
        aptitudeProblemRepository.saveProblem(p);

        if (streakService != null && "Completed".equalsIgnoreCase(status.trim())) {
            streakService.recordActivity(userId, datePracticed.trim(), "aptitude", "Solved: " + title.trim(), topic.trim() + " • " + cleanDifficulty);
        }

        return p;
    }

    public AptitudeProblem updateProblem(String id, String userId, String title, String topic, String difficulty, String platform, String notes, String datePracticed, String status) {
        Optional<AptitudeProblem> opt = aptitudeProblemRepository.findById(id);
        if (opt.isEmpty() || !opt.get().getUserId().equals(userId)) {
            throw new IllegalArgumentException("Problem not found or unauthorized");
        }

        AptitudeProblem p = opt.get();
        if (title != null) {
            if (title.trim().isEmpty()) throw new IllegalArgumentException("Problem Name is required");
            p.setTitle(title.trim());
        }
        if (topic != null) {
            if (topic.trim().isEmpty()) throw new IllegalArgumentException("Topic is required");
            p.setTopic(topic.trim());
        }
        if (difficulty != null) {
            String cleanDiff = normalizeDifficulty(difficulty);
            if (cleanDiff == null) throw new IllegalArgumentException("Difficulty must be Easy, Medium, or Hard");
            p.setDifficulty(cleanDiff);
        }
        if (platform != null) {
            if (platform.trim().isEmpty()) throw new IllegalArgumentException("Platform is required");
            p.setPlatform(platform.trim());
        }
        if (notes != null) p.setNotes(notes);
        if (datePracticed != null) {
            if (datePracticed.trim().isEmpty()) throw new IllegalArgumentException("Date Solved is required");
            p.setDatePracticed(datePracticed.trim());
        }
        if (status != null) {
            if (status.trim().isEmpty()) throw new IllegalArgumentException("Status is required");
            p.setStatus(status.trim());
        }

        aptitudeProblemRepository.saveProblem(p);

        if (streakService != null && "Completed".equalsIgnoreCase(p.getStatus())) {
            streakService.recordActivity(userId, p.getDatePracticed(), "aptitude", "Completed: " + p.getTitle(), p.getTopic() + " • " + p.getDifficulty());
        }

        return p;
    }

    private String normalizeDifficulty(String difficulty) {
        if (difficulty == null || difficulty.trim().isEmpty()) return null;
        String d = difficulty.trim().toLowerCase();
        if ("easy".equals(d)) return "Easy";
        if ("medium".equals(d)) return "Medium";
        if ("hard".equals(d)) return "Hard";
        return null;
    }

    public boolean deleteProblem(String id, String userId) {
        return aptitudeProblemRepository.deleteProblem(id, userId);
    }

    public Map<String, Object> getAptitudeStats(String userId) {
        List<AptitudeProblem> problems = aptitudeProblemRepository.findByUserId(userId);
        Map<String, Integer> userAptProgress = progressRepository.getAptitudeProgress(userId);
        return aptitudeScoringService.calculateScore(problems, userAptProgress);
    }

    public List<Map<String, Object>> getTopicsWithProgress(String userId) {
        Map<String, Integer> userAptProgress = progressRepository.getAptitudeProgress(userId);
        List<AptitudeProblem> problems = aptitudeProblemRepository.findByUserId(userId);

        Map<String, Integer> topicProblemCounts = new HashMap<>();
        Map<String, Integer> topicEasy = new HashMap<>();
        Map<String, Integer> topicMed = new HashMap<>();
        Map<String, Integer> topicHard = new HashMap<>();

        for (AptitudeProblem p : problems) {
            if (p == null) continue;
            if (p.getStatus() != null && !"Completed".equalsIgnoreCase(p.getStatus().trim())) continue;
            String topicName = p.getTopic();
            topicProblemCounts.put(topicName, topicProblemCounts.getOrDefault(topicName, 0) + 1);
            String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
            if ("Easy".equalsIgnoreCase(diff)) {
                topicEasy.put(topicName, topicEasy.getOrDefault(topicName, 0) + 1);
            } else if ("Hard".equalsIgnoreCase(diff)) {
                topicHard.put(topicName, topicHard.getOrDefault(topicName, 0) + 1);
            } else {
                topicMed.put(topicName, topicMed.getOrDefault(topicName, 0) + 1);
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (AptitudeTopic t : topics) {
            Map<String, Object> map = t.toMap();
            int legacySolved = userAptProgress.getOrDefault(t.getId(), 0);
            int individualSolved = topicProblemCounts.getOrDefault(t.getName(), 0);
            int e = topicEasy.getOrDefault(t.getName(), 0);
            int m = topicMed.getOrDefault(t.getName(), 0);
            int h = topicHard.getOrDefault(t.getName(), 0);

            if (legacySolved > 0) {
                int addEasy = Math.min(3 - Math.min(3, e), legacySolved);
                e += addEasy;
                m += Math.max(0, legacySolved - addEasy);
            }

            int totalForTopic = legacySolved + individualSolved;
            map.put("problemsSolved", totalForTopic);
            map.put("easySolved", e);
            map.put("mediumSolved", m);
            map.put("hardSolved", h);
            map.put("coreCompleted", e >= 3 && m >= 3);
            map.put("isPracticed", totalForTopic > 0);
            result.add(map);
        }
        return result;
    }

    public void updateProblemsSolved(String userId, String topicId, int count) {
        progressRepository.setAptitudeProblemsSolved(userId, topicId, count);
    }

    public List<AptitudeTopic> getTopics() {
        return topics;
    }

    public AptitudeTopic getTopicById(String id) {
        return topicMap.get(id);
    }
}
