package service;

import model.DSAProblem;
import repository.DSARepository;

import java.util.*;

public class DSAService {
    private final DSARepository dsaRepository;
    private final DSAScoringService dsaScoringService;
    private final DSACurriculumService dsaCurriculumService;
    private StreakService streakService;

    public DSAService(DSARepository dsaRepository) {
        this(dsaRepository, new DSAScoringService(), new DSACurriculumService());
    }

    public DSAService(DSARepository dsaRepository, DSAScoringService dsaScoringService) {
        this(dsaRepository, dsaScoringService, new DSACurriculumService());
    }

    public DSAService(DSARepository dsaRepository, DSAScoringService dsaScoringService, DSACurriculumService dsaCurriculumService) {
        this.dsaRepository = dsaRepository;
        this.dsaScoringService = dsaScoringService != null ? dsaScoringService : new DSAScoringService();
        this.dsaCurriculumService = dsaCurriculumService != null ? dsaCurriculumService : new DSACurriculumService();
    }

    public void setStreakService(StreakService streakService) {
        this.streakService = streakService;
    }

    public DSAScoringService getDsaScoringService() {
        return dsaScoringService;
    }

    public DSACurriculumService getDsaCurriculumService() {
        return dsaCurriculumService;
    }

    public List<Map<String, Object>> getCurriculumWithProgress(String userId) {
        List<DSAProblem> problems = dsaRepository.findByUserId(userId);
        return dsaCurriculumService.getCurriculumWithProgress(problems);
    }

    public List<DSAProblem> getUserProblems(String userId) {
        return dsaRepository.findByUserId(userId);
    }

    public DSAProblem addProblem(String userId, String name, String category, String difficulty, String platform, String notes) {
        return addProblem(userId, name, category, difficulty, platform, notes, "Completed", java.time.LocalDate.now().toString());
    }

    public DSAProblem addProblem(String userId, String name, String category, String difficulty, String platform, String notes, String status, String datePracticed) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Problem Name is required");
        }
        if (category == null || category.trim().isEmpty()) {
            throw new IllegalArgumentException("Category is required");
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

        String normalizedCategory = dsaCurriculumService.toCanonicalCategory(category.trim());
        String cleanNotes = notes != null ? notes : "";

        String id = "dsa_" + UUID.randomUUID().toString().substring(0, 8);
        DSAProblem problem = new DSAProblem(id, userId, name.trim(), normalizedCategory, "", cleanDifficulty, platform.trim(), cleanNotes, status.trim(), datePracticed.trim());
        dsaRepository.saveProblem(problem);

        if (streakService != null && "Completed".equalsIgnoreCase(status.trim())) {
            String detail = normalizedCategory + " • " + cleanDifficulty;
            streakService.recordActivity(userId, datePracticed.trim(), "coding", "Solved: " + name.trim(), detail);
        }

        return problem;
    }

    public DSAProblem addProblem(String userId, String name, String category, String subtopic, String difficulty, String platform, String notes, String status, String datePracticed) {
        return addProblem(userId, name, category, difficulty, platform, notes, status, datePracticed);
    }

    public DSAProblem updateProblem(String id, String userId, String name, String category, String difficulty, String platform, String notes) {
        return updateProblem(id, userId, name, category, difficulty, platform, notes, null, null);
    }

    public DSAProblem updateProblem(String id, String userId, String name, String category, String difficulty, String platform, String notes, String status, String datePracticed) {
        Optional<DSAProblem> opt = dsaRepository.findById(id);
        if (opt.isEmpty() || !opt.get().getUserId().equals(userId)) {
            throw new IllegalArgumentException("Problem not found or unauthorized");
        }

        DSAProblem problem = opt.get();
        if (name != null) {
            if (name.trim().isEmpty()) throw new IllegalArgumentException("Problem Name is required");
            problem.setName(name.trim());
        }
        if (category != null) {
            if (category.trim().isEmpty()) throw new IllegalArgumentException("Category is required");
            problem.setCategory(dsaCurriculumService.toCanonicalCategory(category.trim()));
        }
        problem.setSubtopic("");
        if (difficulty != null) {
            String cleanDiff = normalizeDifficulty(difficulty);
            if (cleanDiff == null) throw new IllegalArgumentException("Difficulty is required (Easy, Medium, or Hard)");
            problem.setDifficulty(cleanDiff);
        }
        if (platform != null) {
            if (platform.trim().isEmpty()) throw new IllegalArgumentException("Platform is required");
            problem.setPlatform(platform.trim());
        }
        if (notes != null) problem.setNotes(notes);
        if (status != null) {
            if (status.trim().isEmpty()) throw new IllegalArgumentException("Status is required");
            problem.setStatus(status.trim());
        }
        if (datePracticed != null) {
            if (datePracticed.trim().isEmpty()) throw new IllegalArgumentException("Date Solved is required");
            problem.setDatePracticed(datePracticed.trim());
        }

        dsaRepository.saveProblem(problem);

        if (streakService != null && "Completed".equalsIgnoreCase(problem.getStatus())) {
            streakService.recordActivity(userId, problem.getDatePracticed(), "coding", "Completed: " + problem.getName(), problem.getCategory() + " • " + problem.getDifficulty());
        }

        return problem;
    }

    public DSAProblem updateProblem(String id, String userId, String name, String category, String subtopic, String difficulty, String platform, String notes, String status, String datePracticed) {
        return updateProblem(id, userId, name, category, difficulty, platform, notes, status, datePracticed);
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
        return dsaRepository.deleteProblem(id, userId);
    }

    public Map<String, Object> getDsaStats(String userId) {
        List<DSAProblem> problems = dsaRepository.findByUserId(userId);
        Map<String, Object> scoringResult = dsaScoringService.calculateScore(problems);

        // Include platform counts for frontend platform distribution analysis
        Map<String, Integer> platformCounts = new LinkedHashMap<>();
        for (DSAProblem p : problems) {
            String platform = p.getPlatform() != null && !p.getPlatform().isBlank() ? p.getPlatform().trim() : "LeetCode";
            platformCounts.put(platform, platformCounts.getOrDefault(platform, 0) + 1);
        }
        scoringResult.put("platformCounts", platformCounts);
        scoringResult.put("total", problems.size());
        scoringResult.put("distinctCategories", scoringResult.get("categoriesCovered"));

        return scoringResult;
    }
}
