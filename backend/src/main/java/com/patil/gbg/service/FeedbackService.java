package com.patil.gbg.service;

import com.patil.gbg.dto.FeedbackRequest;
import com.patil.gbg.entities.Feedback;

public interface FeedbackService {

    public Feedback createFeedback(FeedbackRequest feedbackRequest);
}
