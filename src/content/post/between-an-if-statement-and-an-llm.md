---
title: "Between an If Statement and an LLM"
topic: "Working with AI agents"
description: "My AI assistant spent almost four seconds deciding who should handle a request. I fine-tuned Laya on my Mac to see how often I could skip that first LLM call."
dateFormatted: "December 13, 2026"
tags: ["AI", "AI Agents", "Software Development", "Open Source"]
image: /assets/images/posts/laya-routing-cover.jpg
---

<img src="/assets/images/posts/laya-routing-cover.jpg" alt="A cyclist in an orange jersey takes the road that skips a long climb." width="1536" height="1024" fetchpriority="high" decoding="async" />

I was trying to get an AI assistant to respond faster.

I had [Dave Brailsford’s marginal gains at British Cycling](https://news.sky.com/story/architect-of-team-skys-tour-de-france-victory-10475160) in mind. Break the problem down and see if I could shave 1% off the time each component took.

I started with the harness, the code that manages the conversation and gives the model access to the tools it needs.

I got as far as the first call to the large language model (LLM).

In the first version of the harness I had 12 specialized agents, or *subagents*. When a request came in, the LLM decided whether to answer directly or pass the work on to one of them. That’s what we call *routing*.

I took 588 requests from the test environment and ran them through the router again. Across those requests, the median time for that decision alone is **3.8 seconds**.

I had already written every branch of the code. And I was waiting almost four seconds for an LLM to pick one.

## Do I really need an LLM to make that choice?

All I’m asking the model to do is read a sentence and pick from a limited set of options I list in the prompt myself.

A classification problem.

If the user picks an item from a menu, a few `if` statements do the job. The whole point of the chat, though, is that you can ask for what you want in your own words.

Is there something between an `if` and a general-purpose LLM that’s a better fit for this job?

Around that time TypeSafe introduced [Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev), a model designed to make decisions quickly and cheaply. Give it some text and a list of options and you get a probability for each one.

I wanted to try something like that on my Mac. I started looking for an open source alternative I could also train on my own data.

That’s how I came across [Laya](https://github.com/NandhaKishorM/laya).

## One less call

Meanwhile, I was working on a new version of the harness, still trying to bring response times down. This version has a single agent. The instructions it gets and the tools it can use depend on what the user asks it to do.

Suppose the user wants to record a deadline.

On the first call the LLM reads the request and asks the harness to load the *skill* for managing deadlines. The harness gives it the instructions to follow and makes a new set of tools available, including the one for recording a deadline.

I’m making one call to the model to find out which tools to give it and a second one so it can use them.

If Laya picks the right skill, I can load it straight away. On the very first call the LLM already has the user’s request, the instructions and the tools to get to work.

<figure>
  <a href="/assets/images/posts/laya-routing-en.png">
    <img src="/assets/images/posts/laya-routing-en.png" alt="Without Laya the LLM picks a skill on the first call and uses the tool on the second. With Laya it can use the tool on the first call." width="1260" height="776" loading="lazy" decoding="async" />
  </a>
  <figcaption>When the code accepts Laya’s choice, the LLM can record the deadline on its first call. If the score is too low, the top path still applies.</figcaption>
</figure>

## Trying Laya

Those 3.8 seconds are for the old router. Before measuring any time savings in the new harness, I wanted to know how often Laya would make the right choice.

I gave [Laya Multilingual](https://huggingface.co/convaiinnovations/laya-multilingual) a multiple-choice question. *Given this request, what should the assistant do first?*

There are **22 options**. Of those, 17 identify a skill to load, one lets the harness call a tool directly and the other 4 leave the decision to the LLM.

Laya reads the request and the descriptions of the options together in one pass and gives each option a score.

I did get to write my `if` after all. If Laya picks a skill with a high enough score and the skill is available, I load it right away. If the score is too low, the LLM decides as usual.

Of the original 588 requests, I reused 583, all from the start of a conversation. Each had been labeled with the expected choice among the 22 options in the new harness.

I tried Laya out of the box, before training it on my data. I gave it each request and the descriptions of the options. In this first test, Laya picks the expected answer **52.7% of the time**.

Just over half the time.

## I already had the data for fine-tuning. Almost.

I wanted to see if Laya could learn to make those choices from examples. I decided to try *fine-tuning*. In my case, that means continuing to train the model on my own data.

I had thousands of requests in the logs from the test environment. Next to each one I even had the decision the old router had made.

The first problem was that the old router had to decide which of the 12 subagents should get the work. In the new harness I need to know, for instance, which skill to load.

The second problem shows up in the old router’s results. In this test, **Gemini 3 Flash** gets it wrong nearly one time in five. Across the 501 requests that don’t involve writing data, it makes the expected choice 80.4% of the time. I excluded writes because Gemini often stops to ask for confirmation, just as I asked it to. The test counts that as a mistake.

Taking the decisions in my logs at face value would have taught Laya to make Gemini’s mistakes too.

I went back to the requests. I removed duplicates and messages that only made sense if you’d read the rest of the conversation. When I split the data into training and test sets, I kept variations that differed only by a name, a date or a number together. It’s very easy to train on one and then congratulate yourself on recognizing the other.

Each request needs a label telling the model which option to treat as correct. I wrote a labeling guide based on what each part of the software does, then asked an LLM to go through the requests again using those rules. The comparison with Gemini also uses labels assigned with the help of an LLM.

I’m quite happy to use an LLM for this. It can take hours. Nobody’s waiting for an answer in the chat.

For 4 of the new options I couldn’t find a single training example in the traces. I also used an LLM to generate requests to fill those gaps.

## The mistake I taught it to make

I ran the [fine-tuning](https://pypi.org/project/laya/0.4.17/) on the GPU of my M3 MacBook Pro. For each batch of requests, Laya scores the options. The training code uses the labels to evaluate those scores and update the weights of the entire model.

After each run I was particularly interested in the mistakes Laya made with high confidence. Those are the ones my `if` lets through.

Back to the deadline. Two skills matter here. One handles a single deadline. The other handles several items the user wants to schedule in a single request.

When the user supplied a numbered list of things to schedule, Laya kept picking the skill for a single deadline. And it was pretty sure about it.

I went looking for similar lists in the training data. I found 12 of them labeled for a single deadline.

**If Laya had picked the skill I wanted, I’d have penalized it during training.**

I corrected the labels in both the training and test data. I added different ways of asking for several things to be scheduled together and, for comparison, more requests with a single item. Another 12 cases in the test set require the skill for scheduling multiple items. With those changes, Laya gets all of them right.

I ended up with 6,207 examples, 2,333 from test traces and 3,874 synthetic. I set aside 400 to [calibrate the scores](https://proceedings.mlr.press/v70/guo17a.html) so the model’s confidence would better reflect how often it was right. The last training run took about an hour and a half on my Mac.

## How many calls can I skip?

On the same 583 requests I started with, fine-tuning takes Laya from **52.7% to 93.8%** correct decisions. When I include 249 automated test cases and 105 requests collected later, accuracy reaches 95.7% across all 937 cases.

Then I went back to my `if`. For this model I picked a threshold of 0.98. Below that, the LLM decides. Even when the score meets the threshold, I still have to exclude the 4 options that explicitly leave the decision to the LLM.

If I apply those rules to the test requests, I can skip the first LLM call in **816 out of 937 cases, or 87.1%**. In 11 of those 816 cases, though, Laya sends the request the wrong way.

I used those tests to find the mistakes, revise the labels, add examples and [choose the threshold](https://proceedings.mlr.press/v37/blum15.html). Two requests from the automated tests also appear in the training data. By then I’d learned quite a bit about my test set myself.

## So how much time do I save?

For the new harness, I don’t know yet. I still need to measure how long users wait for a response on requests the model has never seen. It’s tempting to multiply 816 by 3.8 seconds, but I measured those 3.8 seconds on the first harness, the one with 12 subagents.

There I could make a direct comparison. I gave the same 588 requests to Gemini 3 Flash and to the version of Laya I’d fine-tuned to pick a subagent.

| Routing | Gemini 3 Flash | Laya |
| --- | --- | --- |
| Median latency | 3,823 ms | **39.5 ms** |
| Average API cost per decision | $0.011 | **$0** |
| Accuracy (501 requests) | 80.4% | **92.8%** |
| Accuracy on requests routed by Laya (462) | 80.7% | **96.5%** |

The first accuracy row excludes writes, as before. For the last row, I went back to all 588 requests. I picked the 462 where my `if` would have accepted Laya’s decision and compared the two models on just those requests.

The zero in the table refers only to the API call I skip when Laya makes the decision locally. I still have to pay for the machines that run Laya.

For the first harness, I’d estimated about US$160 a month in total for two reserved [AWS c7i.xlarge instances](https://aws.amazon.com/ec2/instance-types/c7i/) running around the clock in Ireland at the discounted rate I had then.

On that first harness, deciding who should handle a request went from almost four seconds to about 40 milliseconds.

I’d set out to shave 1% off the time each component took. **On that one step, I shaved off almost 99%.**
