import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import { createFeedback } from "../../services/feedbackService";

const Feedback = () => {
    const [feedback, setFeedback] = useState({
        rating: 0,
        message: "",
    });

    const [hover, setHover] = useState(0);

    const handleChange = (e) => {
        setFeedback({
            ...feedback,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (feedback.rating === 0) {
            alert("Please select a star rating.");
            return;
        }

        try {
            const response = await createFeedback(feedback);

            console.log("Feedback saved:", response);

            alert("Thank you for your feedback!");

            setFeedback({
                rating: 0,
                message: "",
            });

            setHover(0);

        } catch (error) {
            console.error("Error submitting feedback:", error);
            alert("Failed to submit feedback.");
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-7 col-md-9 col-sm-12">

                    <div className="card shadow-lg border-0 rounded-4">
                        <div className="card-body p-4">

                            <h2 className="text-center text-primary mb-3">
                                Feedback Form
                            </h2>

                            <p className="text-center text-muted mb-4">
                                We'd love to hear your feedback to improve our Expense Tracker.
                            </p>

                            <form onSubmit={handleSubmit}>

                                {/* Rating */}
                                <div className="mb-4 text-center">
                                    <label className="form-label fw-bold fs-5 d-block mb-3">
                                        Rate Your Experience
                                    </label>

                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <FaStar
                                            key={star}
                                            size={45}
                                            className="mx-1"
                                            onClick={() =>
                                                setFeedback({
                                                    ...feedback,
                                                    rating: star,
                                                })
                                            }
                                            onMouseEnter={() => setHover(star)}
                                            onMouseLeave={() => setHover(0)}
                                            style={{
                                                cursor: "pointer",
                                                color:
                                                    star <= (hover || feedback.rating)
                                                        ? "#FFD700"
                                                        : "#d3d3d3",

                                                filter:
                                                    star <= (hover || feedback.rating)
                                                        ? "drop-shadow(0px 0px 10px gold)"
                                                        : "drop-shadow(0px 0px 2px gray)",

                                                transform:
                                                    star <= (hover || feedback.rating)
                                                        ? "scale(1.25)"
                                                        : "scale(1)",

                                                transition: "all 0.25s ease",
                                            }}
                                        />
                                    ))}

                                    <div className="mt-3 text-muted fw-semibold">
                                        {feedback.rating > 0
                                            ? `${feedback.rating} / 5`
                                            : "Hover and click a star"}
                                    </div>
                                </div>

                                {/* Feedback */}
                                <div className="mb-4">
                                    <label className="form-label fw-bold">
                                        Your Feedback
                                    </label>

                                    <textarea
                                        className="form-control"
                                        rows="5"
                                        name="message"
                                        value={feedback.message}
                                        onChange={handleChange}
                                        placeholder="Tell us what you liked or how we can improve..."
                                        required
                                    />
                                </div>

                                <div className="d-grid">
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                    >
                                        Submit Feedback
                                    </button>
                                </div>

                            </form>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Feedback;