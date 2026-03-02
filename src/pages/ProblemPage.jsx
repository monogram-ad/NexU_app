import './Page.css';

export default function ProblemPage() {
    return (
        <div className="split-page-wrapper split-page-wrapper--yellow">
            <div className="split-page-left">
                <span className="split-number">1</span>
            </div>

            <div className="split-page-middle">
                <h1 className="split-title">THE<br />PROBLEM</h1>
                <p>
                    In an era of rapid digital transformation, having a structured, in-house academic
                    management platform is no longer a luxury—it is an absolute necessity. It reflects innovation,
                    responsibility, and a deep commitment to institutional growth and student success.
                </p>
                <p>
                    The current landscape of college life is heavily fragmented. Students, faculty, and administrators are forced to
                    juggle a multitude of disconnected platforms for managing classes, organizing club activities,
                    announcing events, and facilitating professional networking. One app is used for official notices, another for informal group chats, a scattered email thread for club meetings, and a completely different website for academic resources.
                </p>
                <p>
                    This disjointed approach inevitably leads to missed opportunities, critical communication breakdowns, and an overwhelming sense of
                    disorganization that detracts from the core academic experience. Students often miss out on career fairs, guest lectures, or crucial deadlines simply because the information was buried in the wrong channel at the wrong time.
                </p>

                <h2>The Cost of Disorganization</h2>
                <p>
                    When communication is scattered, both students and the institution suffer. Club leaders struggle to reach their audience, faculty members find it difficult to disseminate urgent updates effectively, and the overarching sense of a unified campus community is eroded. The mental bandwidth required just to "stay in the loop" becomes a major source of stress for the student body.
                </p>

                <h2>Enter Nexu</h2>
                <p>
                    Nexu is not just an app — it is a comprehensive, purpose-built ecosystem designed to resolve these inefficiencies from the ground up.
                    It acts as the single source of truth for campus life, representing a definitive step toward:
                </p>

                <ul className="feature-list">
                    <li><strong>Academic discipline</strong>, by drastically reducing the cognitive load of tracking schedules, assignments, and announcements.</li>
                    <li><strong>Digital transparency</strong>, ensuring that every student has equal and immediate access to campus resources.</li>
                    <li><strong>Student accountability</strong>, providing clear records of event participation and community engagement.</li>
                    <li><strong>Administrative efficiency</strong>, allowing faculty to securely manage groups without relying on chaotic external chats.</li>
                </ul>
            </div>

            <div className="split-page-right" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800)' }}>
                <div className="right-top-text">NEXU</div>
                <div className="right-bottom-text">
                    Let's imagine new<br />systems and the strength<br />to bring them to life
                </div>
            </div>
        </div>
    );
}
