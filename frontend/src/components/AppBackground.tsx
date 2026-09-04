import { usePerfil } from "../context/PerfilContext";
import "../pages/AuthShared.css";

function AppBackground() {
    const { wallpaperUrl } = usePerfil();

    return (
        <>
            {wallpaperUrl ? (
                <div
                    className="auth-bg-video auth-bg-image"
                    style={{ backgroundImage: `url("${wallpaperUrl}")` }}
                    aria-hidden="true"
                />
            ) : (
                <video
                    className="auth-bg-video"
                    autoPlay
                    muted
                    loop
                    playsInline
                >
                    <source src="/fundo.mp4" type="video/mp4" />
                </video>
            )}
            <div className="auth-bg-overlay" aria-hidden="true" />
        </>
    );
}

export default AppBackground;
