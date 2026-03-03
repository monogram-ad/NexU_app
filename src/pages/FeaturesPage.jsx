import './Page.css';

const CORE_FEATURES = [
    {
        id: '01',
        title: 'Real-Time Attendance',
        summary: 'Stay on top of your class presence with automated tracking and seamless absence management.',
        points: [
            'Automated Tracking: Monitor your presence across all enrolled classes instantly.',
            'Threshold Alerts: Never lose track of your attendance percentage and stay ahead of minimum requirements.',
            'Leave Management: Seamlessly apply for medical or formal leaves directly within the app.',
        ],
        accent: 'linear-gradient(135deg, #ffe066 0%, #ff922b 100%)',
    },
    {
        id: '02',
        title: 'Assignments & Scheduling',
        summary: 'A unified hub to discover, track, and submit all your coursework while managing your live daily academic schedule.',
        points: [
            'Centralized Hub: Discover, track, and submit all your coursework in one place.',
            'Deadline Reminders: Automated push notifications before due dates.',
            'Beautifully Organized: Your daily academic schedule presented clearly with live room allocations.',
        ],
        accent: 'linear-gradient(135deg, #74c0fc 0%, #4c6ef5 100%)',
    },
    {
        id: '03',
        title: 'Exams & Resources',
        summary: 'Connect your assigned reading and syllabi directly to upcoming exam schedules, powered by a unified library database.',
        points: [
            'Syllabus Integration: Connect assigned reading directly to specific exam dates.',
            'Semester-Wise: Your entire academic journey is cleanly divided into manageable terms.',
            'Integrated PYQ Library: Unified access to the college library\'s official exam database.',
        ],
        accent: 'linear-gradient(135deg, #63e6be 0%, #0ca678 100%)',
    },
    {
        id: '04',
        title: 'Matrix Protocol',
        summary: 'Absolute data privacy through decentralized, end-to-end encrypted official communication channels.',
        points: [
            'Decentralized Infrastructure: Absolute data privacy hosted on official college servers.',
            'End-to-End Encryption: Communications remain private, unlike fragmented WhatsApp groups.',
            'Official Channels: Direct lines to professors, TAs, and specific project groups.',
        ],
        accent: 'linear-gradient(135deg, #ff8787 0%, #c2255c 100%)',
    },
];

export default function FeaturesPage() {
    return (
        <div className="page-container features-modern-page">
            <div className="page-content features-modern-content">
                <div className="features-modern-hero">
                    <p className="features-modern-kicker">NEXU SYSTEM</p>
                    <h1 className="features-modern-title">Core Features</h1>
                    <p className="features-modern-subtitle">
                        All core capabilities of Nexu, designed as one integrated campus operating system.
                    </p>
                </div>

                <div className="features-modern-grid">
                    {CORE_FEATURES.map((feature) => (
                        <article key={feature.id} className="features-modern-card">
                            <div className="features-modern-chip" style={{ background: feature.accent }}>
                                {feature.id}
                            </div>
                            <h2>{feature.title}</h2>
                            <p>{feature.summary}</p>
                            <ul>
                                {feature.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </div>
        </div>
    );
}
