package com.patil.gbg.service;

import com.patil.gbg.dto.FeedbackRequest;
import com.patil.gbg.entities.Feedback;
import com.patil.gbg.repository.FeedbackRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class FeedbackServiceImpl implements FeedbackService {


    private final FeedbackRepository feedbackRepository;

    public FeedbackServiceImpl(FeedbackRepository feedbackRepository){
        this.feedbackRepository = feedbackRepository;
    }

    public Feedback createFeedback(FeedbackRequest feedbackRequest){

        Long loggedInUser = LoggedInUserProvider.getUserId();
        log.info("Getting Logged In UserId ");

        Feedback feedback = new Feedback();
        feedback.setUserId(loggedInUser);
        feedback.setRating(feedbackRequest.getRating());
        feedback.setMessage(feedbackRequest.getMessage());

        Feedback savedFeedback =  feedbackRepository.save(feedback);
        log.info("Saved Feedback with Id: {}", savedFeedback.getId());

        return savedFeedback;
    }
}
