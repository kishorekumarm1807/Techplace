
package util;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {

    private PasswordUtil() {}

    // Hash a password before storing it
    public static String hashPassword(String password) {
        return BCrypt.hashpw(password, BCrypt.gensalt(12));
    }

    // Verify a password against its stored BCrypt hash
    public static boolean verifyPassword(String password, String hashedPassword) {
        if (password == null || hashedPassword == null) {
            return false;
        }

        try {
            return BCrypt.checkpw(password, hashedPassword);
        } catch (IllegalArgumentException e) {
            // Handles existing plaintext passwords during migration
            return false;
        }
    }

    // Check whether a stored password is already a BCrypt hash
    public static boolean isHashed(String storedPassword) {
        return storedPassword != null
                && storedPassword.matches("^\\$2[aby]\\$\\d{2}\\$.*");
    }
}
