import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  registries: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserRegistries(ctx.user.id)
    ),

    listSinceSync: protectedProcedure
      .input(z.object({
        lastSyncTime: z.string().datetime(),
      }))
      .query(({ ctx, input }) =>
        db.getUserRegistriesSinceSync(ctx.user.id, new Date(input.lastSyncTime))
      ),

    create: protectedProcedure
      .input(z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        sleep: z.number().min(0).max(100),
        mentalClarity: z.number().min(0).max(100),
        bodyTension: z.number().min(0).max(100),
        emotion: z.enum(["calm", "anxious", "sad", "happy", "neutral"]),
        markableEvent: z.string().optional(),
        hadDreams: z.boolean().default(false),
      }))
      .mutation(({ ctx, input }) =>
        db.createRegistry({
          userId: ctx.user.id,
          date: input.date,
          sleep: Math.round(input.sleep * 10),
          mentalClarity: Math.round(input.mentalClarity * 10),
          bodyTension: Math.round(input.bodyTension * 10),
          emotion: input.emotion,
          markableEvent: input.markableEvent || null,
          hadDreams: input.hadDreams ? 1 : 0,
        })
      ),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        sleep: z.number().min(0).max(100).optional(),
        mentalClarity: z.number().min(0).max(100).optional(),
        bodyTension: z.number().min(0).max(100).optional(),
        emotion: z.enum(["calm", "anxious", "sad", "happy", "neutral"]).optional(),
        markableEvent: z.string().optional(),
        hadDreams: z.boolean().optional(),
      }))
      .mutation(({ ctx, input }) => {
        const updateData: Record<string, any> = {};
        if (input.sleep !== undefined) updateData.sleep = Math.round(input.sleep * 10);
        if (input.mentalClarity !== undefined) updateData.mentalClarity = Math.round(input.mentalClarity * 10);
        if (input.bodyTension !== undefined) updateData.bodyTension = Math.round(input.bodyTension * 10);
        if (input.emotion !== undefined) updateData.emotion = input.emotion;
        if (input.markableEvent !== undefined) updateData.markableEvent = input.markableEvent || null;
        if (input.hadDreams !== undefined) updateData.hadDreams = input.hadDreams ? 1 : 0;
        return db.updateRegistry(input.id, ctx.user.id, updateData);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) =>
        db.deleteRegistry(input.id, ctx.user.id)
      ),

    updateSyncMetadata: protectedProcedure
      .input(z.object({ deviceId: z.string() }))
      .mutation(({ ctx, input }) =>
        db.updateSyncMetadata(ctx.user.id, input.deviceId)
      ),
  }),
});

export type AppRouter = typeof appRouter;
