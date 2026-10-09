package com.patil.gbg.feedback.service;

import com.patil.gbg.feedback.dto.FeedbackRequest;
import com.patil.gbg.feedback.entities.Feedback;

public interface FeedbackService {

    public Feedback createFeedback(FeedbackRequest feedbackRequest);
}
