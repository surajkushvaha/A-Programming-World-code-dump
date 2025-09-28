export const Button = (
    { children }: Readonly<{ children: React.ReactNode }>,
    { className }: Readonly<{ className?: string }>,
    { onClick }: Readonly<{ onClick?: () => void }>,
    { disabled }: Readonly<{ disabled?: boolean }>,
    { type }: Readonly<{ type?: "button" | "submit" | "reset" }>,
    { variant }: Readonly<{ variant?: "primary" | "secondary" }>,
    { size }: Readonly<{ size?: "small" | "medium" | "large" }>,
    { loading }: Readonly<{ loading?: boolean }>,
    { icon }: Readonly<{ icon?: React.ReactNode }>,
    { iconPosition }: Readonly<{ iconPosition?: "left" | "right" }>,
    { ariaLabel }: Readonly<{ ariaLabel?: string }>,
) => {
    return (
        <button
            className={`button ${className} ${variant} ${size}`}
            onClick={onClick}
            disabled={disabled}
            type={type}
            aria-label={ariaLabel}
        >
            {loading ? (
                <span className="loader"></span>
            ) : (
                <>
                    {icon && iconPosition === "left" && icon}
                    {children}
                    {icon && iconPosition === "right" && icon}
                </>
            )}
        </button>
    );
};