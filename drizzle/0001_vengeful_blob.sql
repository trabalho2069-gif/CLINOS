CREATE TABLE `registries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`date` varchar(10) NOT NULL,
	`sleep` int NOT NULL,
	`mentalClarity` int NOT NULL,
	`bodyTension` int NOT NULL,
	`emotion` enum('calm','anxious','sad','happy','neutral') NOT NULL,
	`markableEvent` text,
	`hadDreams` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `registries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncMetadata` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`lastSyncTime` timestamp NOT NULL DEFAULT (now()),
	`deviceId` varchar(255) NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `syncMetadata_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `registries` (`userId`);--> statement-breakpoint
CREATE INDEX `dateIdx` ON `registries` (`date`);