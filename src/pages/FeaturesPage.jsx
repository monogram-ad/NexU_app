import './Page.css';

export default function FeaturesPage() {
    return (
        <>
            <div className="split-page-wrapper split-page-wrapper--white">
                <div className="split-page-left">
                    <span className="split-number">1</span>
                </div>

                <div className="split-page-middle">
                    <h1 className="split-title">REAL-TIME<br />ATTENDANCE</h1>
                    <p>
                        Stay on top of your class presence with automated tracking and seamless absence management.
                    </p>
                    <ul className="feature-list">
                        <li><strong>Automated Tracking:</strong> Monitor your presence across all enrolled classes instantly.</li>
                        <li><strong>Threshold Alerts:</strong> Never lose track of your attendance percentage and stay ahead of minimum requirements.</li>
                        <li><strong>Leave Management:</strong> Seamlessly apply for medical or formal leaves directly within the app.</li>
                    </ul>
                </div>

                <div className="split-page-right" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=800)' }}>
                    <div className="right-top-text">NEXU FEATURES</div>
                    <div className="right-bottom-text">
                        Stay accountable<br />stay present
                    </div>
                </div>
            </div>

            <div className="split-page-wrapper split-page-wrapper--white">
                <div className="split-page-left">
                    <span className="split-number">2</span>
                </div>

                <div className="split-page-middle">
                    <h1 className="split-title">ASSIGNMENTS<br />& SCHEDULING</h1>
                    <p>
                        A unified hub to discover, track, and submit all your coursework while managing your live daily academic schedule.
                    </p>
                    <ul className="feature-list">
                        <li><strong>Centralized Hub:</strong> Discover, track, and submit all your coursework in one place.</li>
                        <li><strong>Deadline Reminders:</strong> Automated push notifications before due dates.</li>
                        <li><strong>Beautifully Organized:</strong> Your daily academic schedule presented clearly with live room allocations.</li>
                    </ul>
                </div>

                <div className="split-page-right" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800)' }}>
                    <div className="right-top-text">NEXU FEATURES</div>
                    <div className="right-bottom-text">
                        Never miss a<br />deadline again
                    </div>
                </div>
            </div>

            <div className="split-page-wrapper split-page-wrapper--white">
                <div className="split-page-left">
                    <span className="split-number">3</span>
                </div>

                <div className="split-page-middle">
                    <h1 className="split-title">EXAMS &<br />RESOURCES</h1>
                    <p>
                        Connect your assigned reading and syllabi directly to upcoming exam schedules, powered by a unified library database.
                    </p>
                    <ul className="feature-list">
                        <li><strong>Syllabus Integration:</strong> Connect assigned reading directly to specific exam dates.</li>
                        <li><strong>Semester-Wise:</strong> Your entire academic journey is cleanly divided into manageable terms.</li>
                        <li><strong>Integrated PYQ Library:</strong> Unified access to the college library's official exam database.</li>
                    </ul>
                </div>

                <div className="split-page-right" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800)' }}>
                    <div className="right-top-text">NEXU FEATURES</div>
                    <div className="right-bottom-text">
                        Information organized<br />for success
                    </div>
                </div>
            </div>

            <div className="split-page-wrapper split-page-wrapper--white">
                <div className="split-page-left">
                    <span className="split-number">4</span>
                </div>

                <div className="split-page-middle">
                    <h1 className="split-title">MATRIX<br />PROTOCOL</h1>
                    <p>
                        Absolute data privacy through decentralized, end-to-end encrypted official communication channels.
                    </p>
                    <ul className="feature-list">
                        <li><strong>Decentralized Infrastructure:</strong> Absolute data privacy hosted on official college servers.</li>
                        <li><strong>End-to-End Encryption:</strong> Communications remain private, unlike fragmented WhatsApp groups.</li>
                        <li><strong>Official Channels:</strong> Direct lines to professors, TAs, and specific project groups.</li>
                    </ul>
                </div>

                <div className="split-page-right" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?auto=format&fit=crop&q=80&w=800)' }}>
                    <div className="right-top-text">NEXU FEATURES</div>
                    <div className="right-bottom-text">
                        Decentralized chat<br />uncompromised privacy
                    </div>
                </div>
            </div>
        </>
    );
}
