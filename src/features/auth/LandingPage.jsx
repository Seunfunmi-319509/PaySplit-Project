import { Link } from 'react-router-dom'

import brand from '../../assets/figma/landing/brand.svg'
import macbook from '../../assets/figma/landing/macbook.png'
import dashboardPreview from '../../assets/figma/landing/dashboard-preview.png'
import platform from '../../assets/figma/landing/platform.png'
import loginArrow from '../../assets/figma/landing/login-arrow.svg'
import signupArrow from '../../assets/figma/landing/signup-arrow.svg'
import apple from '../../assets/figma/landing/apple.svg'
import googlePlay from '../../assets/figma/landing/google-play.svg'

import './landing.css'

export default function LandingPage() {
    return (
        <main className="landing-page">

            <header className="landing-header">

                <Link to="/" className="landing-brand">
                    <img src={brand} alt="" />
                    <span>Paysplit</span>
                </Link>

                <nav
                    aria-label="Public navigation"
                    className="landing-navigation"
                >
                    <a href="#about">About PaySplit</a>
                    <span>Blog</span>
                    <span>Contact</span>
                </nav>

                <div className="landing-actions">

                    <Link
                        to="/login"
                        className="landing-login"
                    >
                        Login
                        <img src={loginArrow} alt="" />
                    </Link>

                    <Link
                        to="/signup"
                        className="landing-signup"
                    >
                        Get Started
                        <img src={signupArrow} alt="" />
                    </Link>

                </div>

            </header>

            <section
                id="about"
                className="landing-hero"
            >

                <div
                    className="landing-mockup"
                    aria-hidden="true"
                >
                    <img
                        src={macbook}
                        alt=""
                        className="landing-macbook"
                    />

                    <img
                        src={dashboardPreview}
                        alt=""
                        className="landing-preview"
                    />

                    <img
                        src={platform}
                        alt=""
                        className="landing-platform"
                    />
                </div>

                <div
                    className="landing-glow"
                    aria-hidden="true"
                />

                <div className="landing-copy">

                    <h1>
                        We automate salary partitions
                        that ignite financial clarity.
                    </h1>

                    <div className="landing-stores">

                        <div
                            className="landing-store"
                            title="Native app availability not confirmed"
                        >
                            <img src={apple} alt="" />

                            <div>
                                <small>Download on the</small>
                                <span>App Store</span>
                            </div>
                        </div>

                        <div
                            className="landing-store"
                            title="Native app availability not confirmed"
                        >
                            <img src={googlePlay} alt="" />

                            <div>
                                <small>Download on the</small>
                                <span>Google play</span>
                            </div>
                        </div>

                    </div>

                </div>

            </section>

        </main>
    )
}