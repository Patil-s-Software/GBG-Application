package com.patil.gbg.email.util;

public final class NameExtractorUtil {

    private NameExtractorUtil() {
        // prevent instantiation
    }

    public static String extractNameFromEmail(String email) {

        if (email == null || !email.contains("@")) {
            return "User";
        }

        // Extract local part
        String localPart = email.substring(0, email.indexOf("@"));

        // Replace separators with space
        localPart = localPart.replace(".", " ")
                .replace("_", " ")
                .replace("-", " ");

        // Insert space before capital letters (camelCase handling)
        localPart = localPart.replaceAll("([a-z])([A-Z])", "$1 $2");

        // Remove digits
        localPart = localPart.replaceAll("\\d", "");

        // Trim & normalize spaces
        localPart = localPart.trim().replaceAll("\\s+", " ");

        if (localPart.length() < 3) {
            return "User";
        }

        // Capitalize words properly (Indian names safe)
        StringBuilder formattedName = new StringBuilder();

        for (String word : localPart.split(" ")) {

            if (!word.isEmpty()) {

                formattedName.append(
                        Character.toUpperCase(word.charAt(0))
                );

                if (word.length() > 1) {
                    formattedName.append(word.substring(1));
                }

                formattedName.append(" ");
            }
        }

        return formattedName.toString().trim();
    }
}
