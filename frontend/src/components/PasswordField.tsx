import { useState } from "react";
import type { ReactNode } from "react";

interface PasswordFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    minLength?: number;
    extraLabel?: ReactNode;
    required?: boolean;
}

function PasswordField({
    id,
    label,
    value,
    onChange,
    placeholder,
    minLength,
    extraLabel,
    required = true,
}: PasswordFieldProps) {
    const [visivel, setVisivel] = useState(false);

    return (
        <div className="input-group">
            <div className="password-label">
                <label htmlFor={id}>{label}</label>
                {extraLabel}
            </div>

            <div className="password-field">
                <input
                    id={id}
                    type={visivel ? "text" : "password"}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    minLength={minLength}
                    required={required}
                />

                <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setVisivel((atual) => !atual)}
                    aria-label={visivel ? "Ocultar senha" : "Visualizar senha"}
                >
                    {visivel ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 5.1A10.9 10.9 0 0 1 12 5c7 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.4" />
                            <path d="M6.7 6.7C3.7 8.6 2 12 2 12s3 7 10 7a10.4 10.4 0 0 0 4.3-.9" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    )}
                </button>
            </div>
        </div>
    );
}

export default PasswordField;
