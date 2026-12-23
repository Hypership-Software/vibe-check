import { generateText, Output } from 'ai';
import { createAnthropic, type AnthropicProvider } from '@ai-sdk/anthropic';
import { ANTHROPIC_API_KEY } from '@/lib/config';
import { FeatureContentSchema, type FeatureContent } from '@/lib/types/feature-content';
import { FEATURES, type FeatureName } from '@/lib/features';
import { FEATURE_SERVICES } from '@/lib/feature-services';
import { FEW_SHOT_EXAMPLES } from '@/lib/content/examples';

const FEATURE_NAMES = FEATURES.map((feature) => feature.name);
const BATCH_SIZE = 3;

class ContentGenerationService {
  private readonly anthropic: AnthropicProvider;

  private readonly systemPrompt = `You are writing content for "vibe-check" — a free tool that helps people who built apps with AI (using tools like Cursor, Lovable, Bolt, or ChatGPT) understand what might go wrong before it actually does.

Your reader:
- Built a working app with AI in a few hours or days
- Has little or no programming background
- Doesn't know technical jargon — explain everything in plain English
- Is probably excited about what they built and doesn't want to be talked down to
- Needs to understand WHAT could go wrong and WHY it matters, not HOW to fix it at a code level

Your tone:
- Talk like a smart friend who's been through this before, not a lecturer
- Use everyday analogies — compare technical concepts to things people already understand
- Be honest and direct, but never condescending or alarmist
- Make the reader feel empowered ("here's what to watch for") not helpless ("you're screwed")
- Short sentences. No filler. Every word earns its place.

The "checklist" and "auditPrompts" fields each have two variants: "service" and "diy".

Service variant (for users who plugged in a service like Clerk, Stripe, Supabase):
- Checklist items should be things they can actually verify — plain yes/no questions, no jargon
- Audit prompts should help them check their integration is set up correctly
- Frame as "here's what to double-check in your setup"

DIY variant (for users whose AI tool built the feature from scratch):
- Checklist items should still be plain English but can reference what the code should be doing
- Audit prompts should be more thorough — the AI built it, now we're checking its homework
- Frame as "here's what your AI might have skipped"

Rules:
- NEVER use jargon without immediately explaining it in parentheses
- Failure scenarios should tell a story anyone can follow — "You launch, 500 people sign up, then THIS happens"
- Danger zone headlines should be punchy and instantly understandable
- Audit prompts are pasted into AI tools — they should be specific but written so a non-technical person understands what they're asking for
- Checklist items are pass/fail questions a normal person can answer — "Can someone see another user's data by changing the URL?" NOT "Implement row-level security policies"
- Common mistakes should describe what goes wrong in plain terms, not name specific algorithms or protocols
- Statistics should be real and sourced
- Smart move recommendations should be honest — if a service costs money, say so; if DIY is genuinely fine for small scale, say that too`;

  constructor(apiKey: string) {
    this.anthropic = createAnthropic({ apiKey });
  }

  private buildUserPrompt(featureName: FeatureName): string {
    const { services, context } = FEATURE_SERVICES[featureName];
    const serviceList = services.map((service) => `- ${service}`).join('\n');

    return `Generate content for the feature: "${featureName}"\nKnown services for this feature:\n${serviceList}\n\nContext: ${context}`;
  }

  private buildFewShotMessages() {
    return FEATURE_NAMES.flatMap((featureName) => {
      const example = FEW_SHOT_EXAMPLES[featureName];
      if (!example) return [];

      return [
        { role: 'user' as const, content: this.buildUserPrompt(featureName) },
        { role: 'assistant' as const, content: JSON.stringify(example, null, 2) },
      ];
    });
  }

  async generateFeatureContent(featureName: FeatureName): Promise<FeatureContent> {
    const { output } = await generateText({
      model: this.anthropic('claude-sonnet-4-5-20250929'),
      output: Output.object({ schema: FeatureContentSchema }),
      system: this.systemPrompt,
      messages: [
        ...this.buildFewShotMessages(),
        { role: 'user', content: this.buildUserPrompt(featureName) },
      ],
    });

    return output;
  }

  async generateAllFeatureContent(): Promise<Partial<Record<FeatureName, FeatureContent>>> {
    const contentByFeature = { ...FEW_SHOT_EXAMPLES };
    const remainingNames = FEATURE_NAMES.filter(
      (featureName) => !FEW_SHOT_EXAMPLES[featureName]
    );

    for (let start = 0; start < remainingNames.length; start += BATCH_SIZE) {
      await Promise.all(
        remainingNames.slice(start, start + BATCH_SIZE).map(async (featureName) => {
          contentByFeature[featureName] = await this.generateFeatureContent(featureName);
        })
      );
    }

    return contentByFeature;
  }
}

export const contentGenerationService = new ContentGenerationService(ANTHROPIC_API_KEY);
