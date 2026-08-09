CREATE TABLE history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    group_id BINARY(16) NULL,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    id_ref_type BIGINT NOT NULL,
    action VARCHAR(20) NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    time TIMESTAMP NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_history_group
        FOREIGN KEY (group_id)
        REFERENCES user_groups (group_id)
);