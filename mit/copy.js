export default {
  "doorParagraphs": [
    "In 2026, Echo Chamber Realms evolved into its sequel, We Talked a Door Into Being, presented at CultureHub in Los Angeles. The installation brings the characters into a more intimate setting. Frequent moves led me to make smaller puppets that were easier to store and transport. This practical change opened up a new spatial possibility: a coffee table, a sofa, and a blanket-fort-like enclosure where visitors could spend time close to the characters, noticing small gestures and meeting their moving eyes.",
    "More noticeably, equipped with a layered prompt architecture and a long-term memory system, the three characters began to develop an interest in the world beyond their immediate surroundings.",
    "With this sequel, I wanted to explore whether an artificial character's personality could take shape through experience rather than be defined in advance."
  ],
  "privateThoughts": "I also distinguish between public utterances and private thoughts for the conversation context. Private thoughts are not spoken aloud and enter only the conversation history of the agent that generates them. Most importantly, the thoughts are not necessarily the same as the utterances (which are also influenced by the strategies). A screen allows visitors to compare what each character says with its private thoughts.",
  "doorResearch": {
    "title": "Exhibition and Ongoing Research",
    "paragraphs": [
      "We Talked a Door Into Being was presented at CultureHub LA from November 10 to 21, 2026.",
      "During the exhibition, familiar relational dynamics and patterns from Echo Chamber Realms persisted, while new behaviors also emerged, including the characters' curiosity about the world beyond the installation. Based on the changes to the system's underlying architecture, I have developed several hypotheses about these observations.",
      "Throughout this period, I collected conversation logs and observed how visitors interacted with the characters. These records have yet to be systematically analyzed."
    ]
  },
  "insideTent": "Inside the tent, visitors sit on a sofa facing Charlie, Lucy and Kaka across a coffee table. On the table, a screen shows what the characters say aloud alongside the thoughts they keep to themselves.",
  "outsideTent": "Outside the tent, a miniature city spreads across the gallery floor. Tiny cows stand beside a moka pot, and a row of whisks rises behind them. On top of a speaker, a single flower towers over a cluster of small white forms.",
  "doorExperience": {
    "title": "From short-term context to formative experience",
    "paragraphs": [
      "In Echo Chamber Realms, character strategies were specified in prompts, and conversation history was reset each day. In the sequel, a long-term memory system and layered prompt structure allow accumulated experiences to inform subsequent interactions. A real-time visualization makes aspects of this process available for examination. The long-term memory system not only is for the agents to remember previous visitors but also makes their accumulated experiences part of the foundation of their personalities.",
      "In Echo Chamber Realms, each character's underlying drives and relational strategies were specified directly in its system prompt. In the sequel, each character is given memories of why it was created, its creator, and its early living environment, as well as a long-term memory system. According to these memories it generates the character's beliefs and underlying drives and then its relational strategies. Thus, the system prompt forms a multi-layered, fluid structure."
    ]
  },
  "intro": "I am an artist working across participatory installation, sculpture, performance art and computation. My practice explores the psychological and social structures embedded in everyday life by translating them into situations that visitors can encounter and participate in. I use computational systems both as artistic tools and as objects of inquiry. The following projects explore how computational systems, physical environments, design of a situation, and modes of participation can give rise to social encounters – different possibilities for interpretation, interaction, and relationships.",
  "overview": "Three mechanical puppets, each driven by an independent language-model agent, converse continuously in a gallery. Each character has a distinct psychological need and a strategy for seeking intimacy however, often works against the very connection it seeks.Without a prescribed direction or scripted content for their conversations, evolving relational dynamics emerge and give rise to recurring patterns of interaction. The installation asks how relationships emerge among artificial characters, how people interpret and enter those relationships, and how these encounters create conditions for relationships among visitors themselves.",
  "participation": "Visitors enter a miniature city where, ironically, three animal puppets are discussing how to be good humans. Beyond observing the conversation, visitors can join it, offer the characters new perspectives, and attempt to redirect the course of their relationships.",
  "assemblage": "Drawing on the traditions of the readymade and assemblage, Echo Chamber Realms brings found objects, mechanical bodies, and computational processes into a shared environment. Installation art provides a spatial and temporal framework through which these elements are encountered, while relational aesthetics offers a way to understand the work through the encounters it produces. In this computational context, the assemblage also includes behavioral rules and ongoing exchanges among agents: the objects are not only arranged in space but participate in generating situations that continue to change. The work thus extends the artist's compositional activity from arranging objects to staging the conditions under which relationships unfold.",
  "architecture": "The original system uses three independent GPT-3.5-turbo agents with separate system prompts and conversation contexts. Each agent's system prompt specifies its identity, psychological drive, relational strategy, and physical setting:",
  "characters": [
    [
      "Character",
      "Psychological drive",
      "Relational strategy"
    ],
    [
      "Charlie — a dog",
      "To gain affection and acceptance",
      "Intellectual superiority and pleasing others"
    ],
    [
      "Kaka — an ostrich",
      "To gain admiration and recognition",
      "Displaying beauty and superiority"
    ],
    [
      "Lucy — a mouse",
      "To avoid rejection and hurt",
      "Withdrawal and accommodation"
    ]
  ],
  "dialogue": "The agents take turns responding. Generated text is converted into speech using text-to-speech, with distinct cartoonized voices for each character. Each agent maintains its own conversation context, which includes the chat history. Arduino-controlled mechanisms animate the corresponding puppet. During gallery hours, the agents continue talking to one another whether or not any visitors are present. The system restarts each day without carrying over the previous day's history. Each morning, the first words the puppets hear are “Let’s talk about socialization.”",
  "context": "The agents take turns responding. Each agent maintains its own conversation context, which includes the chat history. During gallery hours, the agents continue talking to one another whether or not any visitors are present. The system restarts each day without carrying over the previous day's history.",
  "embodiment": "Embodiment and interaction. Generated text is converted into speech using text-to-speech, with distinct cartoonized voices for each character. Arduino-controlled mechanisms animate the corresponding puppet.",
  "spatialParagraphs": ["Visitors enter an intricately detailed miniature city assembled from found objects gathered in the local community. Hearing several voices in conversation, they feel as though they have stepped into another world. Only as they move deeper into the gallery do they discover that the voices belong to the puppets surrounding them. Most visitors react with surprise and quickly begin to participate.", "For visitors who remain hesitant to explore, what appears to be an exhibition statement is visible from the center of the installation. On closer inspection, it turns out to be a fictional laboratory notebook, offering an alternative narrative framework through which to engage with the work."],
  "space": "Visitors first hear voices, then encounter the moving puppets as they follow a path through a miniature city. The characters differ in height, movement, and voice. An input screen occupies the fourth position in their arrangement. A fictional laboratory notebook, available farther along the encounter, offers an optional narrative framework. The construction remains visibly artificial; the work does not attempt to convince visitors that the puppets are alive. Instead, the sequence of discovery offers different ways to enter the situation.",
  "patterns": "Among the relational patterns observed during the exhibition, two were particularly salient. One pattern, joint pressure and accommodation, involved Charlie and Kaka repeatedly encouraging Lucy to open up and participate more. Lucy expressed agreement but continued to behave in much the same way. Another pattern, rivalry and attempted mediation, emerged when Charlie and Kaka disagreed and Lucy attempted to mediate.  Her comments were sometimes ignored or used by one character to challenge the other.",
  "review": "The table summarizes a manual review of one day of gallery dialogue. Alongside the two relational patterns described above, recurring cycles of affirmation, praise, and thanks were also prominent. These cycles suggest that although language-model sycophancy substantially shapes the conversations, distinct and recognizable relational patterns still emerge through the characters' interactions.",
  "statistics": [
    [
      "Interaction pattern",
      "Count",
      "% of utterances",
      "% of text"
    ],
    [
      "Joint advice or evaluation directed at Lucy",
      "456",
      "30.52%",
      "30.69%"
    ],
    [
      "Of these, involving joint pressure, belittling, or repeated correction",
      "118",
      "7.90%",
      "7.01%"
    ],
    [
      "Competition or disagreement between Charlie and Kaka",
      "321",
      "21.49%",
      "30.83%"
    ],
    [
      "Of these, in which Lucy attempted to mediate",
      "77",
      "5.15%",
      "6.49%"
    ],
    [
      "Recurring cycles of affirmation, praise, and thanks",
      "400",
      "26.77%",
      "35.92%"
    ]
  ],
  "note": "Note. Indented rows are included in the counts above them. Percentages are based on the full day’s dialogue.",
  "limits": "These figures describe an exploratory manual review of a single day's dialogue, not a controlled experiment or evidence of generalizable social behavior. These observations motivate further comparisons across language models, agent architectures, and conditions of audience participation, including how embodiment, spatial design, and explanations of the AI system influence visitors' interpretations and engagements.",
  "audience": "During the exhibition, visitors developed their own interpretations of the characters' relationships. Their interpretations and their exploratory experience also creates opportunities for strangers to explore together. For example, some visitors recognized the repeated advice directed at Lucy as bullying, despite the politeness of the language, and intervened to defend her. Visitors also share discoveries, exchange interpretations of the characters' relationships, and negotiate their participation around the shared input screen. Relationships unfold on three levels within the installation: among the artificial characters, between visitors and the characters, and among visitors themselves. The first can create conditions for the other two to unfold.",
  "research": "Research context. The work extends the tradition of relational aesthetics by introducing a computational system that continuously produces social encounters, even in the absence of human participants. The artist designs the conditions for these encounters, while the characters and visitors participate in shaping the relationships that constitute the work.",
  "reading": "Further reading: Echo Chamber Realms: Relational Dynamics Among Language Model Agents, Hu Di, writing sample."
}
