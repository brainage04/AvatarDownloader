/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 brainage04
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export interface Notice {
    text: string;
    variant?: "default" | "success" | "critical";
}

export interface NotifierOptions {
    toast(notice: Notice): void;
    fallback(notice: Notice): void | Promise<void>;
    log(message: string, error: unknown): void;
}

export function createNotifier({ toast, fallback, log }: NotifierOptions) {
    // Retrying a failed toast lookup rescans every webpack module (Vencord 1.15.16, src/utils/lazy.ts:97).
    let toastBroken = false;

    function showFallback(notice: Notice) {
        try {
            Promise.resolve(fallback(notice)).catch(error => log(`Could not show "${notice.text}"`, error));
        } catch (error) {
            log(`Could not show "${notice.text}"`, error);
        }
    }

    return (notice: Notice) => {
        if (!toastBroken) {
            try {
                toast(notice);
                return;
            } catch (error) {
                toastBroken = true;
                log("Toasts are broken, showing notifications instead", error);
            }
        }
        showFallback(notice);
    };
}
