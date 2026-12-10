package service.quizbank;

import model.QuizQuestion;
import java.util.*;

public final class QuizBankHelper {
    private QuizBankHelper() {}

    public static void addCore(List<QuizQuestion> pool, String id, String subjectId, String topicId,
                               String difficulty, String questionType, String question,
                               String opt0, String opt1, String opt2, String opt3,
                               int correctIdx, String explanation) {
        if (correctIdx < 0 || correctIdx > 3) {
            throw new IllegalArgumentException("Invalid correctIdx for " + id);
        }
        pool.add(new QuizQuestion(
                id,
                topicId,
                "core_cs",
                subjectId,
                difficulty,
                questionType,
                question,
                List.of(opt0, opt1, opt2, opt3),
                correctIdx,
                explanation
        ));
    }

    public static void addApt(List<QuizQuestion> pool, String id, String topicId, String difficulty,
                              String question, String opt0, String opt1, String opt2, String opt3,
                              int correctIdx, String explanation) {
        pool.add(new QuizQuestion(
                id,
                topicId,
                "aptitude",
                "aptitude",
                difficulty,
                "conceptual",
                question,
                List.of(opt0, opt1, opt2, opt3),
                correctIdx,
                explanation
        ));
    }

    public static List<QuizQuestion> buildAllCoreQuestions() {
        List<QuizQuestion> pool = new ArrayList<>(1000);
        DbmsQuestionBank.addAll(pool);
        OsQuestionBank.addAll(pool);
        CnQuestionBank.addAll(pool);
        OopQuestionBank.addAll(pool);
        DsaConceptQuestionBank.addAll(pool);
        CoaQuestionBank.addAll(pool);
        SeQuestionBank.addAll(pool);
        ProgFundQuestionBank.addAll(pool);
        JavaQuestionBank.addAll(pool);
        CppQuestionBank.addAll(pool);
        SqlPracQuestionBank.addAll(pool);
        WebTechQuestionBank.addAll(pool);
        SdePracQuestionBank.addAll(pool);
        ProbAptQuestionBank.addAll(pool);
        return pool;
    }
}
