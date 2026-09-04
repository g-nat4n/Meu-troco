interface AppLogoProps {
    size?: number;
    className?: string;
}

function AppLogo({ size = 44, className = "app-logo" }: AppLogoProps) {
    return (
        <img
            src="/logo.png"
            alt="MeuTroco"
            className={className}
            width={size}
            height={size}
        />
    );
}

export default AppLogo;
