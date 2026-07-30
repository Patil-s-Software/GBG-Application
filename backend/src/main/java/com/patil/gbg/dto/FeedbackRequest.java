package com.patil.gbg.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FeedbackRequest {

        @NotNull(message = "Rating is required")
        @Min(value = 1, message = "Rating must be between 1 and 5")
        @Max(value = 5, message = "Rating must be between 1 and 5")
        private Integer rating;

        @NotBlank(message = "Feedback content is required")
        @Size(min = 5, max = 1000, message = "Feedback content must be between 5 and 1000 characters")
        private String message;
}
