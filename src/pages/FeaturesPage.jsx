import './Page.css';

export default function FeaturesPage() {
    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Core Features</h1>
                <p>Nexu unifies the experience. Discover events, join communities, and manage your academic life in one seamless, centralized application.</p>

                <div className="features-grid">
                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Real-time Attendance</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Automated Tracking:</strong> Monitor your presence across all enrolled classes instantly.</li>
                            <li><strong>Threshold Alerts:</strong> Never lose track of your attendance percentage and stay ahead of minimum requirements.</li>
                            <li><strong>Leave Management:</strong> Seamlessly apply for medical or formal leaves directly within the app.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Assignments Management</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Centralized Hub:</strong> Discover, track, and submit all your coursework in one place.</li>
                            <li><strong>Deadline Reminders:</strong> Automated push notifications before due dates.</li>
                            <li><strong>Quick Review:</strong> Instructors can review and grade submitted files effortlessly.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Dynamic Time Table</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Beautifully Organized:</strong> Your daily academic schedule presented clearly.</li>
                            <li><strong>Room Allocations:</strong> Always know where you need to be and when.</li>
                            <li><strong>Live Updates:</strong> Real-time notifications for instructor changes, delays, or cancellations.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Exam Timings</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Syllabus Integration:</strong> Connect assigned reading directly to specific exam dates.</li>
                            <li><strong>Countdown Dashboard:</strong> A clear, concise display of upcoming assessments.</li>
                            <li><strong>Logistical Details:</strong> Instantly view your designated times and seating locations.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Semester-Wise Organization</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Logical Groupings:</strong> Your entire academic journey is cleanly divided into manageable terms.</li>
                            <li><strong>Historical Records:</strong> Easily access past grade reports and previous class resources.</li>
                            <li><strong>Curriculum Paths:</strong> Preview future prerequisites and course requirements.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Integrated PYQ Library</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Direct API Connection:</strong> Unified access to the college library's official exam database.</li>
                            <li><strong>Instant Retrieval:</strong> Search by course code to find Previous Year Questions immediately.</li>
                            <li><strong>Offline Access:</strong> Download and save study materials securely on your device.</li>
                        </ul>
                    </div>

                    <div className="tech-item tech-highlight">
                        <div className="tech-header">
                            <h2>Secure Matrix Communication</h2>
                        </div>
                        <ul className="feature-list">
                            <li><strong>Decentralized Infrastructure:</strong> Absolute data privacy hosted on official college servers.</li>
                            <li><strong>End-to-End Encryption:</strong> Communications remain private, unlike fragmented WhatsApp groups.</li>
                            <li><strong>Official Channels:</strong> Direct lines to professors, TAs, and specific project groups.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
