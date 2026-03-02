import './Page.css';

export default function TechPage() {
    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Tech Stack</h1>
                <p>Built for unparalleled speed, infinite scalability, and seamless real-time communication.</p>

                <div className="tech-grid">
                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg"
                                alt="React Logo"
                                className="tech-logo colored-logo"
                            />
                            <h2>React & JSX</h2>
                        </div>
                        <p>
                            A declarative, component-driven UI library for building dynamic and highly interactive frontends.
                            By utilizing React's virtual DOM and JSX syntax, we are able to construct scalable, reusable interface
                            components that react instantly to user input. This ensures that the application feels fluid and native,
                            providing a premium user experience across all devices.
                        </p>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/f/f1/Vitejs-logo.svg"
                                alt="Vite Logo"
                                className="tech-logo colored-logo"
                            />
                            <h2>Vite</h2>
                        </div>
                        <p>
                            Next-generation, lightning-fast frontend tooling that powers our development and optimized production builds.
                            Vite drastically reduces the feedback loop during development with near-instant hot module replacement (HMR),
                            and leverages Rollup under the hood to bundle our application into highly optimized, lightweight static assets.
                        </p>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/7/7c/Matrix_icon.svg"
                                alt="Matrix Logo"
                                className="tech-logo invert-logo"
                            />
                            <h2>Matrix Protocol</h2>
                        </div>
                        <p>
                            Most importantly, we utilize the Matrix Protocol for our robust connection backbone.
                            Matrix is an open standard designed specifically for secure, decentralized, real-time communication.
                            Unlike traditional centralized databases, Matrix provides us with a resilient, end-to-end encrypted infrastructure
                            for all chat and messaging features. This guarantees that student data, private conversations, and club communications
                            remain strictly confidential, infinitely scalable, and free from corporate data mining. By adopting Matrix, we
                            future-proof our platform's communication layer.
                        </p>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/d/d9/Node.js_logo.svg"
                                alt="Node.js Logo"
                                className="tech-logo colored-logo"
                            />
                            <h2>Node.js & Express Security</h2>
                        </div>
                        <p>
                            While our frontend is statically optimized, true security happens at the server level. We employ a custom
                            Node.js and Express backend to serve the application, integrated deeply with Helmet middleware. This architecture
                            injects un-bypassable HTTP security headers on every request—including a strict Content Security Policy (CSP),
                            HTTP Strict Transport Security (HSTS), and X-Frame-Options to block clickjacking. This ensures the delivery of our
                            application is fortified against common web vulnerabilities before it even reaches the browser.
                        </p>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <img
                                src="/android-studio.svg"
                                alt="Android Studio Logo"
                                className="tech-logo colored-logo"
                            />
                            <h2>Android Studio</h2>
                        </div>
                        <p>
                            The primary integrated development environment (IDE) we utilize for building the native mobile application.
                            Android Studio provides the robust toolset required to seamlessly integrate all of Nexu's core features—from
                            real-time attendance tracking to Matrix-powered chat—into a performant, native mobile experience.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
