import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import styles from '../../common/style/LoginForm.module.css'

const LoginForm = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Animation refs
    const containerRef = useRef(null);
    const formCardRef = useRef(null);
    const logoContainerRef = useRef(null);
    const headingRef = useRef(null);
    const descriptionRef = useRef(null);
    const emailFieldRef = useRef(null);
    const passwordFieldRef = useRef(null);
    const buttonRef = useRef(null);
    const linksRef = useRef(null);
    const featuresRef = useRef(null);
    const errorRef = useRef(null);

    // Background animation refs
    const circle1Ref = useRef(null);
    const circle2Ref = useRef(null);
    const circle3Ref = useRef(null);

    useEffect(() => {
        // Set initial states
        gsap.set([containerRef.current], { opacity: 0 });
        gsap.set(formCardRef.current, { y: 50, opacity: 0, scale: 0.95 });
        gsap.set(logoContainerRef.current, { scale: 0, rotation: -180 });
        gsap.set([headingRef.current, descriptionRef.current], { y: 20, opacity: 0 });
        gsap.set([emailFieldRef.current, passwordFieldRef.current], { x: -30, opacity: 0 });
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
            .to(emailFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.2')
            .to(passwordFieldRef.current, { x: 0, opacity: 1, duration: 0.5 }, '-=0.3')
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

            // Shake effect
            gsap.to(formCardRef.current, {
                x: [-5, 5, -5, 5, 0],
                duration: 0.4,
                ease: 'power2.inOut'
            });
        }
    }, [error]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Button press animation
        gsap.to(buttonRef.current, {
            scale: 0.98,
            duration: 0.1,
            yoyo: true,
            repeat: 1
        });

        try {
            await login(email, password);
            // setUser(user);
            // Success animation - fade out
            gsap.to(formCardRef.current, {
                scale: 0.95,
                opacity: 0,
                y: -20,
                duration: 0.4,
                ease: 'power2.in',
                onComplete: () => navigate('/dashboard')
            });

        } catch (err) {
            setError('Invalid email or password. Please try again.');
            setIsLoading(false);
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
        <div className={styles.loginContainer} ref={containerRef}>
            {/* Background Animation */}
            <div className={styles.backgroundLayer}>
                <div className={`${styles.animatedCircle} ${styles.circle1}`} ref={circle1Ref}></div>
                <div className={`${styles.animatedCircle} ${styles.circle2}`} ref={circle2Ref}></div>
                <div className={`${styles.animatedCircle} ${styles.circle3}`} ref={circle3Ref}></div>
                <div className={styles.gridPattern}></div>
            </div>

            {/* Login Card */}
            <div className={styles.formCard} ref={formCardRef}>
                
                {/* Logo */}
                <div className={styles.logoContainer} ref={logoContainerRef}>
                    <div className={styles.logoCircle}>
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                            <path d="M20 5L28 12V20L20 27L12 20V12L20 5Z" fill="url(#logoGradient)" stroke="white" strokeWidth="2"/>
                            <circle cx="20" cy="19" r="4" fill="white"/>
                            <defs>
                                <linearGradient id="logoGradient" x1="12" y1="5" x2="28" y2="27">
                                    <stop offset="0%" stopColor="var(--primary-color)" />
                                    <stop offset="100%" stopColor="var(--secondary-color)" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                </div>

                {/* Heading */}
                <div className={styles.formHeader}>
                    <h1 ref={headingRef}>Welcome to GBG</h1>
                    <p ref={descriptionRef}>Group Budget & Expense Management System</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className={styles.loginFormContent}>
                    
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
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onFocus={() => handleInputFocus(emailFieldRef)}
                                onBlur={() => handleInputBlur(emailFieldRef)}
                                required
                            />
                        </div>
                    </div>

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
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => handleInputFocus(passwordFieldRef)}
                                onBlur={() => handleInputBlur(passwordFieldRef)}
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

                    {/* Remember & Forgot */}
                    <div className={styles.formOptions} ref={linksRef}>
                        <label className={styles.rememberCheckbox}>
                            <input type="checkbox" aria-label="remember-me"/>
                            <span>Remember me</span>
                        </label>
                        <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit" 
                        className={styles.submitButton}
                        ref={buttonRef}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <div className={styles.buttonSpinner}></div>
                                <span>Signing in...</span>
                            </>
                        ) : (
                            <>
                                <span>Sign in to your account</span>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                    <polyline points="12 5 19 12 12 19"/>
                                </svg>
                            </>
                        )}
                    </button>

                    {/* Sign Up Link */}
                    <div className={styles.signupSection}>
                        <span>Don't have an account?</span>
                        <Link to="/register" className={styles.signupLink}>Create an account</Link>
                    </div>
                </form>

                {/* Features */}
                <div className={styles.featuresSection} ref={featuresRef}>
                    <div className={styles.featureDivider}>
                        <span>Trusted by teams worldwide</span>
                    </div>
                    <div className={styles.featuresGrid}>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                            </svg>
                            <span>Secure</span>
                        </div>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                            </svg>
                            <span>Fast</span>
                        </div>
                        <div className={styles.featureBadge}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                            </svg>
                            <span>Collaborative</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LoginForm;