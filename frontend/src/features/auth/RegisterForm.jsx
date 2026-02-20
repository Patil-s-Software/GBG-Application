import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../services/authService';
import gsap from 'gsap';
import styles from '../../common/style/RegisterForm.module.css';
import { ReactComponent as LogoSvg } from "../../assets/logo.svg";
import api from '../../services/api';

const RegisterForm = () => {
    const navigate = useNavigate();
    
    // State for form fields
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    // OTP States
    const [showOtpField, setShowOtpField] = useState(false);
    const [otp, setOtp] = useState(''); // Changed from array to string
    const [otpSending, setOtpSending] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    // Animation refs (existing refs)
    const containerRef = useRef(null);
    const formCardRef = useRef(null);
    const logoContainerRef = useRef(null);
    const headingRef = useRef(null);
    const descriptionRef = useRef(null);
    const nameFieldRef = useRef(null);
    const emailFieldRef = useRef(null);
    const passwordFieldRef = useRef(null);
    const confirmPasswordFieldRef = useRef(null);
    const buttonRef = useRef(null);
    const linksRef = useRef(null);
    const featuresRef = useRef(null);
    const errorRef = useRef(null);
    const circle1Ref = useRef(null);
    const circle2Ref = useRef(null);
    const circle3Ref = useRef(null);
    
    // OTP refs
    const otpFieldRef = useRef(null);
    const otpInputRef = useRef(null); // Changed to single ref

    // Existing animations
    useEffect(() => {
        // Set initial states
        gsap.set([containerRef.current], { opacity: 0 });
        gsap.set(formCardRef.current, { y: 50, opacity: 0, scale: 0.95 });
        gsap.set(logoContainerRef.current, { scale: 0, rotation: -180 });
        gsap.set([headingRef.current, descriptionRef.current], { y: 20, opacity: 0 });
        gsap.set([nameFieldRef.current, emailFieldRef.current, passwordFieldRef.current, confirmPasswordFieldRef.current], { x: -30, opacity: 0 });
        gsap.set(buttonRef.current, { y: 20, opacity: 0, scale: 0.9 });
        gsap.set([linksRef.current, featuresRef.current], { y: 10, opacity: 0 });

        // Master timeline
        const masterTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

        masterTL
            .to(containerRef.current, { opacity: 1, duration: 0.3 })
            .to(formCardRef.current, { 
                y: 0, 
                opacity: 1, 
                scale: 1, 
                duration: 0.8, 
                ease: 'back.out(1.4)' 
            })
            .to(logoContainerRef.current, { 
                scale: 1, 
                rotation: 0, 
                duration: 0.6, 
                ease: 'back.out(1.7)' 
            }, '-=0.4')
            .to(headingRef.current, { y: 0, opacity: 1, duration: 0.5 }, '-=0.3')
            .to(descriptionRef.current, { y: 0, opacity: 1, duration: 0.5 }, '-=0.3')
            .to(nameFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.2')
            .to(emailFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.35')
            .to(passwordFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.35')
            .to(confirmPasswordFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.35')
            .to(buttonRef.current, { 
                y: 0, 
                opacity: 1, 
                scale: 1, 
                duration: 0.5, 
                ease: 'back.out(1.5)' 
            }, '-=0.2')
            .to(linksRef.current, { y: 0, opacity: 1, duration: 0.4 }, '-=0.2')
            .to(featuresRef.current, { y: 0, opacity: 1, duration: 0.4 }, '-=0.2');

        // Background circles animation
        gsap.to(circle1Ref.current, {
            x: 30,
            y: -30,
            rotation: 360,
            duration: 20,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });

        gsap.to(circle2Ref.current, {
            x: -40,
            y: 40,
            rotation: -360,
            duration: 25,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });

        gsap.to(circle3Ref.current, {
            x: 20,
            y: 20,
            rotation: 180,
            duration: 30,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });

    }, []);

    // Error animation
    useEffect(() => {
        if (error && errorRef.current) {
            gsap.fromTo(errorRef.current,
                { opacity: 0, y: -10, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.7)' }
            );

            gsap.to(formCardRef.current, {
                x: [-5, 5, -5, 5, 0],
                duration: 0.4,
                ease: 'power2.inOut'
            });
        }
    }, [error]);

    // OTP Field Animation
    useEffect(() => {
        if (showOtpField && otpFieldRef.current) {
            gsap.fromTo(otpFieldRef.current,
                { height: 0, opacity: 0, y: -20 },
                { 
                    height: 'auto', 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.5, 
                    ease: 'power2.out',
                    onComplete: () => {
                        if (otpInputRef.current) {
                            otpInputRef.current.focus();
                        }
                    }
                }
            );
        }
    }, [showOtpField]);

    // Resend Timer
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => {
                setResendTimer(resendTimer - 1);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle OTP change
    const handleOtpChange = (e) => {
        const value = e.target.value;
        // Only allow numbers and maximum 6 digits
        if (value.length <= 6 && /^\d*$/.test(value)) {
            setOtp(value);
        }
    };

    // Send OTP
    const sendOTP = async () => {
        if (!formData.email) {
            setError('Please enter your email first');
            return;
        }

        setError('');
        setOtpSending(true);

        try {
            // Call your OTP send API
            const response = await api.post('/auth/send-mail', { 
                email: formData.email 
            });

            if (response.status === 200) {
                setShowOtpField(true);
                setOtpSent(true);
                setResendTimer(60); // 60 seconds timer
                setOtp(''); // Reset as string
                
                // Success animation
                gsap.to(emailFieldRef.current, {
                    scale: 1.02,
                    duration: 0.2,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.inOut'
                });
            }
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to send OTP. Please try again.';
            setError(msg);
        } finally {
            setOtpSending(false);
        }
    };

    // Handle Form Submission with OTP verification
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Check if OTP was sent
        if (!otpSent || !showOtpField) {
            return setError("Please verify your email first");
        }

        // Check if OTP is complete
        if (otp.length !== 6) {
            return setError("Please enter the complete 6-digit OTP");
        }

        // Basic Validation
        if (formData.password !== formData.confirmPassword) {
            return setError("Passwords do not match");
        }
        if (formData.password.length < 6) {
            return setError("Password must be at least 6 characters");
        }

        try {
            setLoading(true);

            gsap.to(buttonRef.current, {
                scale: 0.98,
                duration: 0.1,
                yoyo: true,
                repeat: 1
            });

            // Call the API with OTP included
            await register({
                full_name: formData.fullName,
                email: formData.email,
                password: formData.password,
                otp: otp // Include OTP in registration
            });

            gsap.to(formCardRef.current, {
                scale: 0.95,
                opacity: 0,
                y: -20,
                duration: 0.4,
                ease: 'power2.in',
                onComplete: () => navigate('/login')
            });
            
        } catch (err) {
            const msg = err.response?.data?.message || "Registration failed. Try again.";
            setError(msg);
            setLoading(false);
        }
    };

    const handleInputFocus = (ref) => {
        gsap.to(ref.current, {
            scale: 1.01,
            duration: 0.2,
            ease: 'power2.out'
        });
    };

    const handleInputBlur = (ref) => {
        gsap.to(ref.current, {
            scale: 1,
            duration: 0.2,
            ease: 'power2.out'
        });
    };

    return (
        <div className={styles.registerContainer} ref={containerRef}>
            {/* Background Animation */}
            <div className={styles.backgroundLayer}>
                <div className={`${styles.animatedCircle} ${styles.circle1}`} ref={circle1Ref}></div>
                <div className={`${styles.animatedCircle} ${styles.circle2}`} ref={circle2Ref}></div>
                <div className={`${styles.animatedCircle} ${styles.circle3}`} ref={circle3Ref}></div>
                <div className={styles.gridPattern}></div>
            </div>

            {/* Register Card */}
            <div className={styles.formCard} ref={formCardRef}>
                
                {/* Logo */}
                <div className={styles.logoContainer} ref={logoContainerRef}>
                    <div className={styles.logoCircle}>
                        <LogoSvg />
                    </div>
                </div>

                {/* Heading */}
                <div className={styles.formHeader}>
                    <h1 ref={headingRef}>Join GBG</h1>
                    <p ref={descriptionRef}>Manage shared expenses easily with your group</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className={styles.registerFormContent}>
                    
                    {/* Full Name Field */}
                    <div className={styles.formField} ref={nameFieldRef}>
                        <label htmlFor="fullName">Full Name</label>
                        <div className={styles.inputContainer}>
                            <svg className={styles.inputIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                <circle cx="12" cy="7" r="4"/>
                            </svg>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="Enter your name"
                                value={formData.fullName}
                                onChange={handleChange}
                                onFocus={() => handleInputFocus(nameFieldRef)}
                                onBlur={() => handleInputBlur(nameFieldRef)}
                                required
                            />
                        </div>
                    </div>

                    {/* Email Field */}
                    <div className={styles.formField} ref={emailFieldRef}>
                        <label htmlFor="email">Email Address</label>
                        <div className={styles.inputContainer}>
                            <svg className={styles.inputIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                <polyline points="22,6 12,13 2,6"/>
                            </svg>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                onFocus={() => handleInputFocus(emailFieldRef)}
                                onBlur={() => handleInputBlur(emailFieldRef)}
                                required
                                disabled={otpSent}
                            />
                            {otpSent && (
                                <svg className={styles.verifiedIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                                </svg>
                            )}
                        </div>
                        
                        {/* Email Verification Link */}
                        {!otpSent && (
                            <button
                                type="button"
                                className={styles.verifyLink}
                                onClick={sendOTP}
                                disabled={otpSending}
                            >
                                {otpSending ? (
                                    <>
                                        <div className={styles.miniSpinner}></div>
                                        Sending OTP...
                                    </>
                                ) : (
                                    <>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                                        </svg>
                                        Send OTP to verify email
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* OTP Field - Single Input */}
                    {showOtpField && (
                        <div className={styles.formField} ref={otpFieldRef}>
                            <label htmlFor="otp">Enter OTP</label>
                            <p className={styles.otpHelper}>Enter the 6-digit code sent to {formData.email}</p>
                            <div className={styles.inputContainer}>
                                <svg className={styles.inputIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                                    <circle cx="12" cy="12" r="1"/>
                                </svg>
                                <input
                                    ref={otpInputRef}
                                    id="otp"
                                    name="otp"
                                    type="text"
                                    placeholder="Enter 6-digit OTP"
                                    value={otp}
                                    onChange={handleOtpChange}
                                    onFocus={() => handleInputFocus(otpFieldRef)}
                                    onBlur={() => handleInputBlur(otpFieldRef)}
                                    disabled={loading}
                                    autoComplete="one-time-code"
                                />
                            </div>
                            <div className={styles.resendContainer}>
                                {resendTimer > 0 ? (
                                    <p>Resend code in {resendTimer}s</p>
                                ) : (
                                    <button
                                        type="button"
                                        className={styles.resendButton}
                                        onClick={sendOTP}
                                        disabled={otpSending}
                                    >
                                        {otpSending ? 'Sending...' : 'Resend Code'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Password Field */}
                    <div className={styles.formField} ref={passwordFieldRef}>
                        <label htmlFor="password">Password</label>
                        <div className={styles.inputContainer}>
                            <svg className={styles.inputIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Create a strong password"
                                value={formData.password}
                                onChange={handleChange}
                                onFocus={() => handleInputFocus(passwordFieldRef)}
                                onBlur={() => handleInputBlur(passwordFieldRef)}
                                required
                            />
                        </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div className={styles.formField} ref={confirmPasswordFieldRef}>
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <div className={styles.inputContainer}>
                            <svg className={styles.inputIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="Re-enter your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                onFocus={() => handleInputFocus(confirmPasswordFieldRef)}
                                onBlur={() => handleInputBlur(confirmPasswordFieldRef)}
                                required
                            />
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className={styles.errorAlert} ref={errorRef}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <line x1="12" y1="8" x2="12" y2="12"/>
                                <line x1="12" y1="16" x2="12.01" y2="16"/>
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Terms & Conditions */}
                    <div className={styles.termsSection} ref={linksRef}>
                        <label className={styles.termsCheckbox}>
                            <input type="checkbox" required aria-label="terms"/>
                            <span>
                                I agree to the{' '}
                                <Link to="/terms" className={styles.termsLink}>Terms & Conditions</Link>
                                {' '}and{' '}
                                <Link to="/privacy" className={styles.termsLink}>Privacy Policy</Link>
                            </span>
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        className={styles.submitButton}
                        ref={buttonRef}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <div className={styles.buttonSpinner}></div>
                                <span>Creating account...</span>
                            </>
                        ) : (
                            <>
                                <span>Create account</span>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                    <polyline points="12 5 19 12 12 19"/>
                                </svg>
                            </>
                        )}
                    </button>

                    {/* Login Link */}
                    <div className={styles.loginSection}>
                        <span>Already have an account?</span>
                        <Link to="/login" className={styles.loginLink}>Sign in</Link>
                    </div>
                </form>

                {/* Features */}
                <div className={styles.featuresSection} ref={featuresRef}>
                    <div className={styles.featureDivider}>
                        <span>What you'll get</span>
                    </div>
                    <div className={styles.featuresGrid}>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                            </svg>
                            <span>Group Management</span>
                        </div>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="1" x2="12" y2="23"/>
                                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                            </svg>
                            <span>Expense Tracking</span>
                        </div>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                                <line x1="12" y1="22.08" x2="12" y2="12"/>
                            </svg>
                            <span>Smart Reports</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default RegisterForm;