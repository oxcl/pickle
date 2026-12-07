# Pickle — Product & Development Specification

## 1. Overview

Pickle is a small, playful web application that turns sorting into a game.

The user provides an unordered list of arbitrary text items. Rather than manually sorting the list, they play through a dynamically generated sequence of short, interactive games that express their preferences. A probabilistic preference-learning engine continuously interprets this feedback, constructs a ranking, estimates its confidence, and determines which interaction would be most valuable next.

The ranking is available at any point. The user decides when the machine understands their preferences sufficiently well and can stop playing whenever they are satisfied.

The experience is inspired by Duolingo: visually engaging, animated, tactile, approachable, and built around short, varied interactions.

Pickle should remain a small, exceptionally well-crafted utility. Its sophistication should be inside the machine, not in the complexity of the product.

## 2. Identity

- **Name:** Pickle
- **Domain:** pickle.intricate-machines.com
- **Studio:** Intricate Machines
- **Mascot:** A playful, original anthropomorphic pickle.

The mascot plays a similar role in the product's identity to Duolingo's owl, without imitating its character design.

Pickle should have a recognizable, charming visual identity and a strong personality.

## 3. Fundamental principles

- The application must work equally well on mobile and desktop.
- The experience must be fun, interactive, visually polished and animated.
- All computation and data storage happen locally on the user's device.
- The application is entirely offline-capable after its initial load.
- There is no backend, authentication, AI service, analytics or telemetry.
- The machine must genuinely learn from feedback rather than simulate learning through arbitrary scores.
- Every game contributes to a unified preference model.
- The machine determines which game to present and which items participate.
- The user determines when the result is good enough.
- There are no correct or incorrect preference answers.
- Prefer simplicity and craftsmanship over additional features.

## 4. Application structure

The application consists of five primary pages, accessible through a persistent bottom navigation bar:

1. Items
2. Play
3. Ranking
4. Insights
5. Settings

Navigation should remain simple and consistent across mobile and desktop.

### 4.1. Items

The Items page is the entry point of the application and the place where users manage their lists.

Users can:

- Create, name, rename, delete and switch between multiple independent lists.
- Paste multiline text, with each non-empty line becoming an item.
- Manually add individual items.
- Edit and remove existing items.
- Reset the learned preferences of a list without deleting its items.
- Import and export lists and their associated sessions.

Each list maintains its own feedback history, learned preferences, ranking and statistics.

Items can be added, edited or removed at any point without unnecessarily discarding previously acquired preference information. Adding new items should introduce new uncertainty that the machine can gradually resolve.

Items are arbitrary text. The application does not need to understand their semantic meaning.

There is no configurable ranking criterion. The application uses a consistent, general concept of preference and priority.

### 4.2. Play

The Play page is the primary experience of Pickle.

It presents a sequence of interactive flashcards, each containing one small preference-elicitation game.

Only one game is presented at a time. Each game should be immediately understandable and enjoyable to interact with.

The screen consists primarily of:

- A confidence indicator at the top.
- The current game and its instructions.
- Interactive game controls.
- Skip and undo controls.
- The persistent bottom navigation.

The confidence indicator occupies a similar position to Duolingo's lesson progress bar. However, it represents the machine's actual confidence in the current ranking, rather than progress through a predetermined sequence.

There is no predefined number of flashcards, fixed lesson structure or mandatory completion point.

After each submitted answer, the machine updates its beliefs, recalculates its confidence and selects the next game.

Transitions between games should be animated and satisfying.

Users can skip a game without providing preference evidence and undo their most recent submitted answer.

Equal preferences must be supported wherever appropriate. Contradictory feedback must be accepted naturally without requiring the user to resolve inconsistencies manually.

The user can leave the session at any moment and resume later.

### 4.3. Ranking

The Ranking page displays the machine's current best estimate of the ordered list.

It must be available throughout the learning process, not only after a session is completed.

The page should provide:

- A clean, numbered list ordered from highest to lowest priority.
- Small, unobtrusive indicators of individual item uncertainty.
- Animated changes in item positions as the ranking evolves.
- Manual rearrangement of items.
- A convenient action to copy the ordered list as plain text.

Manual rearrangement constitutes additional preference feedback. It informs the underlying model rather than permanently overriding it.

The ranking must remain a simple ordered list. There is no alternative tier-list results view.

### 4.4. Insights

The Insights page provides a visually interesting but approachable window into the machine's behavior.

It should include:

- Current overall ranking confidence.
- Confidence evolution throughout the session.
- Number of items.
- Number of games played.
- Total time spent playing.
- Average response times.
- Statistics about the different game types.
- Estimated usefulness of different game types.
- The most and least certain item positions.
- Particularly difficult or uncertain decisions.
- Simple explanations of why the machine selects particular games.

Use attractive charts, small visualizations and concise explanations.

The page should feel like a charming statistics screen within a game, not an enterprise analytics dashboard or scientific research interface.

All statistics must be derived from actual observations and model estimates.

### 4.5. Settings

The Settings page provides a small collection of application preferences.

Include:

- Light, dark and system appearance modes.
- Individual game-type preferences.
- The ability to enable or disable each game type.
- The ability to express which games the user prefers.
- Sound controls.
- Haptic feedback controls on supported devices.

Game preferences influence the machine's game-selection policy.

Avoid unnecessary configuration. Users should be able to use the entire application without visiting Settings.

## 5. Game collection

Pickle includes fourteen game types.

These are different interfaces through which the user provides information about the same underlying preferences.

Each game should have a distinctive visual personality and interaction style while remaining consistent with the application's overall design.

### 5.1. Tug of War

Present two items and ask which is preferred and by how much.

Use a visually expressive, bidirectional preference scale with a neutral midpoint representing equality.

The interaction captures both preference direction and strength.

It should feel more tactile and playful than a conventional form slider.

### 5.2. Duel

Present two items and ask the user to choose one.

This is the simplest and fastest interaction.

Support an equal-preference response.

### 5.3. Pick a Winner

Present a small collection of items and ask the user to select the most important one.

The selected item provides evidence of preference over the remaining alternatives.

### 5.4. Best & Worst

Present a small collection of items and ask the user to select the most important and least important.

This establishes relationships between both extremes and the remaining items.

### 5.5. Fix the Machine

Present the machine's estimated placement of an item within a small portion of the ranking.

Ask whether the item belongs higher, lower or approximately where it currently is.

The user critiques the machine's understanding rather than constructing a ranking from scratch.

### 5.6. Mini Ranking

Present a small subset of items and ask the user to arrange them in preference order.

The interaction should use satisfying drag-and-drop or equivalent arrangement controls.

Avoid presenting unnecessarily large collections.

### 5.7. Easy Choice

Present two pairs of items and ask which pair feels easier to decide between.

The user then expresses their preference within the selected pair.

This provides evidence about both the direction of a preference and the relative distinguishability of the two pairs.

### 5.8. Read Your Mind

The machine makes a prediction about the user's preferences.

For example:

> I think you care more about offline support than custom themes.

The user confirms or rejects the prediction, or indicates equality or uncertainty where appropriate.

This should be a particularly playful interaction, presenting the machine as attempting to understand the user.

Avoid repeatedly framing predictions in a way that encourages automatic agreement.

### 5.9. Draw the Line

Present a small collection of items and ask the user to establish a boundary between more important and less important items.

Use an interactive, movable divider.

The interaction captures relationships between the groups without requiring a complete ordering within either group.

The user must not be forced to accept an incorrect proposed ordering to establish the boundary.

### 5.10. Save Two

Present a small collection of items and ask the user to save only two.

The presentation should make the decision feel like a small game rather than a conventional multiple-selection form.

The selected items provide evidence of preference over the unselected items.

No ordering between the two selected items is implied.

### 5.11. Mind the Gap

Present several items and allow the user to arrange them spatially.

Both their order and the distances between them communicate information.

Items placed closely together represent relatively similar preferences. Larger distances represent larger differences in importance.

The interaction should feel physical and intuitive.

### 5.12. Tier List

Present a small collection of items and allow the user to place them into ordered tiers, such as S, A, B and C.

Use colorful, tactile tier containers and satisfying placement animations.

Items in the same tier do not necessarily have identical preferences, and their internal ordering is not inferred from their placement alone.

This replaces the more generic categorization game.

### 5.13. Spend Your Coins

Give the user a small fixed number of virtual coins to distribute among several items.

The distribution represents their relative importance.

Coins should feel like physical objects, with satisfying animations when allocated, removed or transferred.

### 5.14. Find Its Place

Present one item alongside a small ordered collection of reference items.

Ask the user to insert the item where it belongs.

The interaction should provide a quick and intuitive way to establish an item's relative position.

Reference items should be selected thoughtfully, and their estimated ordering should not be treated as unquestionable ground truth.

## 6. Preference-learning engine

The preference-learning engine is the central intelligence of Pickle.

It must be independent of the visual interfaces and operate entirely on the user's device.

Use established mathematical approaches rather than inventing an arbitrary scoring system.

### 6.1. Preference representation and inference

Adopt a **Bayesian Random Utility Model**.

Each item has an unknown latent priority or utility. The machine maintains a probabilistic belief about these utilities, including their estimated values, uncertainty and relationships.

Use a **Laplace approximation with a Gaussian posterior** for computationally practical Bayesian inference.

The model must support:

- Incremental learning.
- Uncertain preferences.
- Equal or nearly equal preferences.
- Contradictory observations.
- Newly introduced items.
- Removed items.
- Revocation of previously submitted feedback.
- Continuous ranking and confidence estimation.

The machine must not assume that every individual answer is perfectly consistent or definitive.

### 6.2. Unified heterogeneous feedback

Adopt the principles of **Reward-Rational Choice (RRC)** as the unifying framework for heterogeneous feedback.

Every game observes the same underlying preferences through a different interaction.

Each game should have an appropriate observation model grounded in established preference-learning techniques, such as:

- Bradley–Terry for binary comparisons.
- Ordered logit for preference strength.
- Multinomial logit for multi-item choices.
- Plackett–Luce for partial rankings.
- MaxDiff models for best–worst selections.
- Ordinal threshold models for ordered categories.
- Appropriate models for corrective, spatial, allocation and distinguishability feedback.

All observations update a single shared preference model.

Do not implement independent scoring engines for different games, and do not treat multiple relationships inferred from a single answer as independent observations without justification.

### 6.3. Response timing

Response time is the only passive behavioral signal collected by the application.

Timing serves two purposes.

First, it helps estimate the cost of different interactions. The machine should gradually learn how quickly the user completes different game types.

Second, it may provide additional information about preference strength.

Adopt the **Drift-Diffusion Model (DDM)** for appropriate binary decisions, allowing response time to contribute evidence about decision difficulty and preference strength.

For other game types, timing is initially used to estimate interaction cost.

Timing must be interpreted cautiously. Reading time, interruptions and hesitation unrelated to preferences must not automatically become evidence of weak preferences.

Do not collect mouse trajectories, eye tracking or other passive behavioral measurements.

### 6.4. Adaptive game selection

Adopt **Cost-Sensitive Bayesian Active Learning** with a greedy, one-step-lookahead acquisition policy.

The machine is responsible for selecting both:

- The next game type.
- The items participating in that game.

Candidate games should be evaluated according to:

- Expected reduction in ranking error.
- Expected time and effort required from the user.
- The user's preferences regarding game types.
- Variety relative to recently presented games.

The objective is to improve the ranking efficiently while maintaining an enjoyable experience.

Do not optimize solely for mathematical information gain at the expense of gameplay variety.

Some controlled randomness is desirable to prevent the experience from becoming unnecessarily repetitive.

The machine should naturally favor different interactions as its understanding develops. Broad exploratory games may be particularly useful initially, while more focused comparisons and corrective interactions may become valuable later.

These patterns should emerge from the selection policy rather than being implemented as rigid gameplay stages.

Respect disabled game types and retain enough information to explain game-selection decisions through Insights.

A full POMDP solver is unnecessary.

### 6.5. Confidence estimation

Use **Bayesian Expected Kendall Accuracy**, derived from expected normalized Kendall distance, to measure the quality of the current ranking.

The measure should estimate how likely the ordering relationships within the current ranking are to be correct according to the posterior distribution.

Normalize the displayed confidence indicator so that:

- 0% represents the uninformed baseline.
- 100% represents complete certainty about the ordering.
- Intermediate values represent the degree of certainty acquired between these extremes.

An uninformed model has an expected pairwise accuracy of 50%. This corresponds to 0% on the normalized confidence indicator.

The confidence percentage is a model-based estimate. It must not be described as the probability that the entire ranking is exactly correct.

Individual item uncertainty should be derived from posterior rank distributions.

Confidence must be allowed to decrease when contradictory feedback or newly introduced items increase uncertainty.

Never artificially increase confidence to make gameplay feel more rewarding.

### 6.6. Termination

There is no automatic termination condition.

The machine continuously communicates its confidence, and the user decides whether further refinement is worthwhile.

A ranking must always be available for inspection, correction and copying.

## 7. Visual design and interaction

Pickle should be inspired by the quality and interaction design of Duolingo without visually cloning it.

The visual language should emphasize:

- Expressive typography.
- Cheerful, carefully chosen colors.
- Rounded, tactile controls.
- Visually distinctive games.
- Playful illustrations.
- Clear visual hierarchy.
- Spring-based animations.
- Satisfying transitions.
- Generous spacing.
- Excellent light and dark themes.

Animations are an essential part of the experience rather than an optional decorative layer.

Pay particular attention to the physical feeling of interactions: moving cards, selecting alternatives, distributing coins, dragging items, manipulating sliders and placing items into tiers.

The confidence indicator should animate smoothly when its value changes.

Ranking changes should be visually understandable, with items moving naturally into their new positions.

Avoid excessive decoration that competes with the text or makes decisions harder.

### 7.1. Mascot

Pickle is an occasional animated presence throughout the application.

Appropriate appearances include:

- Transitions between flashcards.
- Onboarding.
- The Items page.
- The Ranking page.
- The Insights page.
- Small celebratory moments.
- Decorative illustrations and occasional playful remarks.

The mascot should not be permanently present inside every game.

There is no need for an elaborate emotional state system or continuous character reactions to individual decisions.

Games themselves remain the primary focus of the Play page.

Use Rive for character animations. Establish an original, recognizable pickle character and a cohesive animation style.

Any written remarks from the mascot should be authored in advance, not AI-generated.

### 7.2. Mobile and desktop

Both mobile and desktop must be first-class experiences.

Mobile interactions should be comfortable, touch-friendly and responsive.

Desktop should take advantage of the available space without unnecessarily stretching the games across the entire screen. The main gameplay area can remain focused and compact.

Provide keyboard shortcuts for gameplay wherever practical.

Display small contextual keyboard shortcut hints on desktop directly alongside the relevant controls. These hints should not clutter the mobile experience.

### 7.3. Sound and haptics

Use subtle, satisfying sound effects and haptic feedback where appropriate.

Both should be configurable.

Do not use sounds associated with failure or incorrect answers. Preferences are not questions with objectively correct answers.

### 7.4. Onboarding

Provide a brief, playful onboarding experience featuring the mascot.

Explain the essential workflow:

1. Add a list.
2. Play preference games.
3. Watch the machine learn.
4. Take the ranking whenever satisfied.

Onboarding should be short and should not prevent the user from quickly reaching the application.

## 8. Technical decisions

Use the following technologies and architectural approaches:

| Responsibility | Decision |
|---|---|
| Application | Vanilla TypeScript, HTML and CSS |
| Build tooling | Bun |
| UI animation and gestures | Motion |
| Mascot animation | Rive |
| Persistent storage | IndexedDB |
| Preference engine | Pure TypeScript |
| Background computation | Web Worker |
| Offline availability | Progressive Web App and Service Worker |
| Import/export | Versioned JSON |
| Hosting | Cloudflare static hosting |

Do not introduce React, Tailwind, PixiJS or other unnecessary foundational frameworks.

Keep the preference engine independent of the UI.

Run computationally expensive inference and game-selection operations in a Web Worker so that they do not interfere with gameplay responsiveness or animations.

Use deterministic, seeded randomness where appropriate for reproducibility and testing.

### 8.1. Persistence and replayability

All lists, items, preferences, settings, observations and session progress must persist automatically.

Individual feedback events should be retained as the authoritative record of the user's expressed preferences.

The learned model must be reconstructable from this history.

Undo, resetting learned preferences, list modifications and importing sessions must behave consistently with the feedback history.

### 8.2. Import and export

Support importing and exporting complete list sessions, including their items and feedback history.

Use a versioned JSON format that allows the application to restore the learned preferences and relevant statistics.

Plain-text ranking export is available separately through the Ranking page.

### 8.3. Offline operation

Pickle must be installable as a PWA and function without internet access after its initial successful load.

Bundle and cache everything required by the application, including:

- Fonts.
- Illustrations.
- Animation assets.
- Rive runtime assets.
- Sound effects.
- Application code.
- Preference-learning engine.

There must be no dependency on external runtime services, remotely hosted assets, APIs or CDNs.

No user data leaves the device.

### 8.4. Testing

Provide meaningful tests for the mathematical engine and core application behavior.

Particularly important areas include:

- Preference inference.
- Game-specific observation models.
- Confidence calculation.
- Adaptive game selection.
- Contradictory and equal preferences.
- Adding and removing items.
- Undo and replay.
- Deterministic reproducibility.
- Import and export.
- Offline availability.

Verify the learning engine using simulated users with known preferences. The engine should demonstrably improve its rankings as it receives additional informative feedback.

Confidence estimates should be evaluated for reasonable calibration rather than merely appearing to increase over time.

## 9. Explicitly out of scope

Do not expand the application into a general productivity or preference-management platform.

The following are outside the scope:

- Accounts and authentication.
- Backend services.
- Cloud synchronization.
- Collaboration.
- Social features and leaderboards.
- XP, hearts, achievements or streak systems.
- Task management and scheduling.
- AI-generated content.
- Semantic analysis of items.
- Configurable ranking criteria.
- Targeted play or specialized ranking objectives.
- Alternative tier-list results views.
- Automatic session completion.
- Dedicated reduced-motion functionality.
- Elaborate mascot emotional systems.
- Tournament games.
- Which Gap Is Bigger games.
- Passive behavioral tracking beyond response timing.

Do not add features merely because they are conventional in other applications.

## 10. Definition of success

The finished application should allow a user to open Pickle, paste a list of things, enjoy several minutes of varied and satisfying gameplay, watch the machine become increasingly confident about their preferences, and copy a useful ordered list.

It should feel like a carefully designed independent game and a genuinely useful tool at the same time.

The mathematical engine should be credible. The interface should be delightful. The scope should remain small.

**Give Pickle a pile of things. Play with them. Discover what matters more.**
