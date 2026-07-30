package com.patil.gbg.service;

import com.patil.gbg.dto.FeedbackRequest;
import com.patil.gbg.entities.Feedback;
import com.patil.gbg.repository.FeedbackRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class FeedbackServiceImpl implements FeedbackService {


    private final FeedbackRepository feedbackRepository;

    public FeedbackServiceImpl(FeedbackRepository feedbackRepository){
        this.feedbackRepository = feedbackRepository;
    }

    public Feedback createFeedback(FeedbackRequest feedbackRequest){

        Long loggedInUser = LoggedInUserProvider.getUserId();

        Feedback feedback = new Feedback();
        feedback.setUserId(loggedInUser);
        feedback.setRating(feedbackRequest.getRating());
        feedback.setMessage(feedbackRequest.getMessage());

        return feedbackRepository.save(feedback);
    }
}
