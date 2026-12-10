package service.quizbank;

import model.QuizQuestion;
import java.util.ArrayList;
import java.util.List;
import static service.quizbank.QuizBankHelper.addApt;

public final class AptitudeQuestionBank {
    private AptitudeQuestionBank() {}

    public static List<QuizQuestion> buildAllAptitudeQuestions() {
        List<QuizQuestion> p = new ArrayList<>();

        // Quantitative Aptitude
        addApt(p, "apt_num_1", "Numbers", "Easy", "What is the unit digit in the product (784 * 618 * 917 * 463)?", "2", "4", "6", "8", 0, "Unit digits: 4*8=32 (2); 2*7=14 (4); 4*3=12 (2).");
        addApt(p, "apt_num_2", "Numbers", "Easy", "The sum of the first 50 natural numbers is:", "1225", "1275", "1250", "1300", 1, "Sum = n(n+1)/2 = 50 * 51 / 2 = 1275.");
        addApt(p, "apt_div_1", "Divisibility", "Easy", "A number is divisible by 9 if and only if:", "Its last digit is 9", "The sum of its digits is divisible by 9", "It is divisible by both 3 and 6", "Its last two digits are divisible by 9", 1, "A number is divisible by 9 if the sum of its digits is a multiple of 9.");
        addApt(p, "apt_hcf_1", "HCF and LCM", "Medium", "The HCF and LCM of two numbers are 12 and 336 respectively. If one number is 84, find the other:", "36", "48", "54", "64", 1, "Product = HCF * LCM. Other number = (12 * 336) / 84 = 48.");
        addApt(p, "apt_pct_1", "Percentage", "Easy", "If A's salary is 25% more than B's salary, then B's salary is what % less than A's?", "20%", "25%", "16.66%", "33.33%", 0, "Formula: [r / (100 + r)] * 100 = [25 / 125] * 100 = 20%.");
        addApt(p, "apt_pl_1", "Profit and Loss", "Easy", "An item purchased for Rs. 500 is sold for Rs. 650. What is the profit percentage?", "25%", "30%", "20%", "35%", 1, "Profit = 650 - 500 = 150. Profit % = (150/500) * 100 = 30%.");
        addApt(p, "apt_si_1", "Simple Interest", "Easy", "Find the simple interest on Rs. 8,000 at 5% per annum for 3 years:", "Rs. 1,000", "Rs. 1,200", "Rs. 1,400", "Rs. 1,500", 1, "SI = (P * R * T) / 100 = (8000 * 5 * 3) / 100 = Rs. 1,200.");
        addApt(p, "apt_ci_1", "Compound Interest", "Medium", "What is the compound interest on Rs. 10,000 at 10% per annum compounded annually for 2 years?", "Rs. 2,000", "Rs. 2,100", "Rs. 2,200", "Rs. 2,500", 1, "Amount = 10000 * (1.1)^2 = Rs. 12,100. CI = 12100 - 10000 = Rs. 2,100.");
        addApt(p, "apt_ratio_1", "Ratio and Proportion", "Easy", "If A:B = 2:3 and B:C = 4:5, what is A:B:C?", "8:12:15", "6:9:15", "4:6:10", "8:10:15", 0, "Multiply first ratio by 4 and second by 3: A:B = 8:12, B:C = 12:15 -> A:B:C = 8:12:15.");
        addApt(p, "apt_avg_1", "Averages", "Medium", "The average of 5 consecutive odd numbers is 27. What is the largest of these numbers?", "29", "31", "33", "35", 1, "Consecutive odd numbers centered at 27: 23, 25, 27, 29, 31. Largest is 31.");
        addApt(p, "apt_tw_1", "Time and Work", "Easy", "A can finish a task in 10 days and B in 15 days. How long will they take working together?", "5 days", "6 days", "7.5 days", "8 days", 1, "Combined 1-day work = 1/10 + 1/15 = 5/30 = 1/6. Total days = 6 days.");
        addApt(p, "apt_pipe_1", "Pipes and Cisterns", "Medium", "Pipe A fills a tank in 6 hours and Pipe B empties it in 8 hours. If both open, how long to fill?", "12 hours", "18 hours", "24 hours", "30 hours", 2, "Net rate = 1/6 - 1/8 = (4 - 3)/24 = 1/24. Tank fills in 24 hours.");
        addApt(p, "apt_spd_1", "Time, Speed and Distance", "Medium", "A train 150 m long crosses a pole in 10 seconds. What is its speed in km/h?", "45 km/h", "54 km/h", "60 km/h", "72 km/h", 1, "Speed in m/s = 150 / 10 = 15 m/s. In km/h = 15 * (18/5) = 54 km/h.");
        addApt(p, "apt_boat_1", "Boats and Streams", "Medium", "A boat travels 24 km downstream in 2 hours and returns upstream in 4 hours. What is the boat's speed in still water?", "6 km/h", "9 km/h", "8 km/h", "10 km/h", 1, "Downstream speed = 24/2 = 12 km/h. Upstream speed = 24/4 = 6 km/h. Boat speed = (12 + 6)/2 = 9 km/h.");
        addApt(p, "apt_prob_1", "Probability", "Easy", "What is the probability of getting a sum of 7 when rolling two standard 6-sided dice?", "1/6", "1/12", "5/36", "7/36", 0, "Favorable outcomes: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6. Total = 36. Probability = 6/36 = 1/6.");
        addApt(p, "apt_perm_1", "Permutation and Combination", "Medium", "In how many ways can the letters of the word 'LEADER' be arranged?", "720", "360", "120", "480", 1, "Word has 6 letters with 'E' repeating twice: 6! / 2! = 720 / 2 = 360.");
        addApt(p, "apt_mix_1", "Mixture and Allegation", "Hard", "In what ratio must tea at Rs. 62/kg be mixed with tea at Rs. 72/kg so the mixture is worth Rs. 64.50/kg?", "3:1", "3:2", "4:3", "5:3", 0, "By alligation: (72 - 64.5) : (64.5 - 62) = 7.5 : 2.5 = 3 : 1.");
        addApt(p, "apt_age_1", "Averages", "Medium", "The ratio of present ages of A and B is 4:5. After 5 years, the ratio becomes 5:6. What is A's present age?", "15 years", "20 years", "25 years", "30 years", 1, "Let ages be 4x and 5x. (4x+5)/(5x+5) = 5/6 -> 24x + 30 = 25x + 25 -> x = 5. A's age = 4*5 = 20 years.");

        // Logical and Analytical Reasoning
        addApt(p, "apt_log_s1", "Number and Letter Series", "Easy", "Find the next number in the series: 2, 6, 12, 20, 30, ?", "40", "42", "44", "46", 1, "Differences are +4, +6, +8, +10. Next difference is +12: 30 + 12 = 42.");
        addApt(p, "apt_log_s2", "Number and Letter Series", "Medium", "Find the missing term in the letter series: B, D, G, K, P, ?", "S", "T", "V", "W", 2, "Alphabet positions: B(2), D(4), G(7), K(11), P(16). Jumps are +2, +3, +4, +5. Next jump +6 gives 22 = V.");
        addApt(p, "apt_log_c1", "Coding and Decoding", "Medium", "If 'APPLE' is coded as 'EQTPI', what is the code for 'ORANGE'?", "SVETKI", "SVERKI", "SVFRLI", "TWETKI", 1, "Each letter is shifted forward by +4 positions: O->S, R->V, A->E, N->R, G->K, E->I.");
        addApt(p, "apt_log_b1", "Blood Relations", "Easy", "Pointing to a photograph, a woman says: 'He is the only son of my father's only daughter.' How is the man related to the woman?", "Father", "Brother", "Son", "Nephew", 2, "The woman's father's only daughter is the woman herself. The man is her only son.");
        addApt(p, "apt_log_d1", "Direction Sense", "Easy", "A person walks 10m North, turns Right and walks 20m, then turns Right and walks 10m. In which direction and how far is he from his start?", "20m East", "20m West", "10m East", "30m North", 0, "North and South displacements cancel (10 - 10 = 0). The remaining displacement is 20m East.");
        addApt(p, "apt_log_syl1", "Syllogisms", "Easy", "Statements: All cats are animals. All animals are mammals. Conclusion: All cats are mammals.", "Definitely True", "Definitely False", "Cannot be determined", "Partially True", 0, "By universal affirmative deduction: All A are B, all B are C => All A are C.");
        addApt(p, "apt_log_seat1", "Seating Arrangement", "Medium", "Five friends P, Q, R, S, T sit in a row facing North. S is between T and Q. Q is to the immediate left of R. P is to the immediate left of T. Who is in the middle?", "P", "T", "S", "Q", 2, "Arrangement from left to right is P, T, S, Q, R. The middle person is S.");
        addApt(p, "apt_log_rank1", "Ranking and Order", "Easy", "In a class of 45 students, Rahul is 12th from the top. What is his rank from the bottom?", "33rd", "34th", "35th", "32nd", 1, "Rank from bottom = Total - Rank from top + 1 = 45 - 12 + 1 = 34th.");
        addApt(p, "apt_log_an1", "Analogy", "Easy", "Book : Author :: Symphony : ?", "Conductor", "Composer", "Pianist", "Lyricist", 1, "A book is written by an author; a symphony is written/created by a composer.");
        addApt(p, "apt_log_cl1", "Classification", "Medium", "Find the odd one out among these perfect cubes: 64, 125, 343, 512", "64", "125", "343", "512", 0, "64 is both 4^3 and 8^2 (both cube and square), whereas 125, 343, and 512 are cubes only.");

        // Verbal Ability
        addApt(p, "apt_v_err1", "Error Detection", "Medium", "Identify the error in: 'Neither the manager (A) nor the employees (B) was present (C) at the meeting (D).'", "A", "B", "C", "D", 2, "When subjects are joined by 'neither... nor', the verb agrees with the closer subject ('employees', plural -> 'were present').");
        addApt(p, "apt_v_syn1", "Vocabulary & Synonyms/Antonyms", "Easy", "Select the synonym of 'PRAGMATIC':", "Idealistic", "Theoretical", "Practical", "Careless", 2, "Pragmatic means dealing with things sensibly and realistically; practical.");
        addApt(p, "apt_v_ant1", "Vocabulary & Synonyms/Antonyms", "Easy", "Select the antonym of 'EPHEMERAL':", "Transient", "Permanent", "Fleeting", "Fragile", 1, "Ephemeral means lasting for a very short time. The antonym is Permanent.");
        addApt(p, "apt_v_fill1", "Sentence Completion", "Easy", "Despite his best efforts, the young researcher could not ______ the skeptical review board.", "alienate", "convince", "provoke", "confuse", 1, "'Convince' fits the positive context of best efforts overcoming skepticism.");
        addApt(p, "apt_v_pj1", "Para Jumbles", "Medium", "Arrange in logical order: 1. It operates 24/7. 2. The internet has changed communication. 3. Consequently, information flows instantly. 4. People across continents connect seamlessly.", "2, 4, 1, 3", "2, 1, 4, 3", "3, 1, 2, 4", "4, 2, 1, 3", 0, "2 introduces the topic, 4 describes connectivity, 1 provides detail, and 3 concludes.");
        addApt(p, "apt_v_sc1", "Grammar & Sentence Correction", "Easy", "Choose correct form: 'One of my friends ______ going to the conference in Singapore.'", "is", "are", "were", "have been", 0, "The subject is 'One', which is singular, hence takes singular verb 'is'.");

        return p;
    }
}
