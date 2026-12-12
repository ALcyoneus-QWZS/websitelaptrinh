-- SQL schema for persistent website ratings and comments.
-- This file does not connect the static website to a database. The current
-- frontend still saves to localStorage until a backend API is configured.
-- The backend must use the authenticated account ID; never trust an account ID
-- submitted directly by the browser.

CREATE TABLE review_account_moderation (
    account_id VARCHAR(100) PRIMARY KEY,
    display_name VARCHAR(80) NOT NULL,
    moderation_status VARCHAR(16) NOT NULL DEFAULT 'active'
        CHECK (moderation_status IN ('active', 'hidden', 'blocked', 'deleted')),
    status_reason VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status_changed_at TIMESTAMP
);

CREATE TABLE review_feedback (
    review_id VARCHAR(36) PRIMARY KEY,
    account_id VARCHAR(100) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment VARCHAR(500) NOT NULL CHECK (LENGTH(TRIM(comment)) > 0),
    moderation_status VARCHAR(16) NOT NULL DEFAULT 'visible'
        CHECK (moderation_status IN ('visible', 'hidden', 'deleted')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    moderated_at TIMESTAMP,
    FOREIGN KEY (account_id)
        REFERENCES review_account_moderation (account_id)
        ON DELETE CASCADE
);

CREATE INDEX review_feedback_recent_idx
    ON review_feedback (created_at);

CREATE INDEX review_feedback_account_idx
    ON review_feedback (account_id);

-- Admin: inspect every comment and rating, including hidden/deleted items.
SELECT
    feedback.review_id,
    feedback.account_id,
    account.display_name,
    feedback.rating,
    feedback.comment,
    feedback.moderation_status AS review_status,
    account.moderation_status AS account_status,
    feedback.created_at,
    feedback.moderated_at
FROM review_feedback AS feedback
JOIN review_account_moderation AS account
    ON account.account_id = feedback.account_id
ORDER BY feedback.created_at DESC;

-- Public website: only show visible reviews from active accounts.
SELECT
    account.display_name,
    feedback.rating,
    feedback.comment,
    feedback.created_at
FROM review_feedback AS feedback
JOIN review_account_moderation AS account
    ON account.account_id = feedback.account_id
WHERE feedback.moderation_status = 'visible'
  AND account.moderation_status = 'active'
ORDER BY feedback.created_at DESC;

-- Hide or restore one review. Bind :review_id and :status as parameters.
UPDATE review_feedback
SET moderation_status = :status,
    moderated_at = CURRENT_TIMESTAMP
WHERE review_id = :review_id
  AND :status IN ('visible', 'hidden', 'deleted');

-- Hide or block an account. The backend must also reject new submissions
-- from accounts whose moderation_status is not 'active'.
UPDATE review_account_moderation
SET moderation_status = :status,
    status_reason = :reason,
    status_changed_at = CURRENT_TIMESTAMP
WHERE account_id = :account_id
  AND :status IN ('active', 'hidden', 'blocked', 'deleted');

-- Permanently delete one review.
DELETE FROM review_feedback
WHERE review_id = :review_id;

-- Permanently delete an account and its reviews (the foreign key cascades).
DELETE FROM review_account_moderation
WHERE account_id = :account_id;