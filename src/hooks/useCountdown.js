import { useEffect, useState } from "react";

function msUntilMidnight() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    return midnight - now;
}

// Time left until the daily deals reset at local midnight.
export function useCountdown() {
    const [left, setLeft] = useState(msUntilMidnight);

    useEffect(() => {
        const timer = setInterval(() => setLeft(msUntilMidnight()), 1000);
        return () => clearInterval(timer);
    }, []);

    const total = Math.max(0, Math.floor(left / 1000));

    return {
        hours: String(Math.floor(total / 3600)).padStart(2, "0"),
        minutes: String(Math.floor((total % 3600) / 60)).padStart(2, "0"),
        seconds: String(total % 60).padStart(2, "0"),
    };
}
