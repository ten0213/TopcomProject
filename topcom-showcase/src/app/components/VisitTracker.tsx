"use client";

import { useEffect, useRef } from 'react';

export default function VisitTracker() {
    const hasRecorded = useRef(false);

    useEffect(() => {
        if (hasRecorded.current) return;

        const recordVisit = async () => {
            try {
                await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8088'}/api/stats/visit`, {
                    method: 'POST'
                });
                hasRecorded.current = true;
            } catch (error) {
                console.error("Failed to record visit", error);
            }
        };

        recordVisit();
    }, []);

    return null;
}
