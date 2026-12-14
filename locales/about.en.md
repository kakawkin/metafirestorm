# Secondary stat diminishing returns

Hit and expertise caps were removed in Warlords of Draenor, patch 6.0.2, as stated in [Blizzard's patch notes](https://worldofwarcraft.blizzard.com/en-us/news/16279304). The game no longer has those caps. Secondary stats now use diminishing returns (DR): the more rating you get for one stat from gear, the less each additional point contributes.

DR is calculated from the percentages granted by gear rating. Base values, talents, and buffs do not count toward these thresholds. The penalty applies only to rating that falls into the next bracket; percentages already gained are not reduced.

| Stat percentage from rating | Rating penalty in this bracket |
| --- | ---: |
| 0–30% | None |
| 30–39% | 10% |
| 39–47% | 20% |
| 47–54% | 30% |
| 54–66% | 40% |
| 66–126% | 50% |

For example, your gear grants 35% Critical Strike. The first 30% has no penalty. Of the next 5%, 4.5% counts, so the rating contributes 34.5% Critical Strike. Beyond 126% from gear rating, the stat no longer increases.

I would not treat the first DR penalties as a reason to replace your gear immediately. If a stat works well with your build, a small penalty does not make it useless.

# Primary and secondary stats

Strength, Agility, and Intellect increase the damage or healing of your specialization's abilities. Which one your character needs depends on your spec. Secondary stats affect different parts of gameplay: Critical Strike can make your damage or healing stronger, Haste speeds up your actions, Mastery enhances your spec's mechanics, and Versatility increases damage dealt while reducing damage taken.

Your primary stat usually matters, but that does not mean every item with a higher item level is automatically better. If a new item is only 1–3 item levels higher and its secondary stats suit your spec less, compare the options in a simulation. The difference might be just 0.1–0.3%, or the new item might still come out ahead.

I compared three Arcane Mages from the top rankings for one boss. Their DPS was similar, but their secondary stats were distributed differently.

| Mage | Critical Strike | Haste | Mastery | Versatility |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 762 | 701 | 1076 | 0 |
| 2 | 613 | 788 | 991 | 150 |
| 3 | 1009 | 443 | 1067 | 0 |

Their total secondary rating is almost the same, even though the distribution differs noticeably. Their DPS is also similar. It is easy to blame a low result on too little Critical Strike, Haste, or Mastery. But these examples show players doing similar damage with different stat profiles.

# Best in slot (BiS) gear

BiS, or best in slot, means the best item for each slot in a particular build. A guide's BiS set assumes you can get all the listed items. In practice, you have to build your gear set from whatever drops.

In The War Within (TWW), a neck and ring from a raid were part of the Dark Ranger Hunter's BiS set. Without the ring, the neck lost its value: together, they provided the desired secondary-stat combination.

From what I have seen, even top players use different gear sets. Some equip the neck and two rings from a BiS list; others use what they have found. They still complete high keys and Mythic raids. Compare your whole set instead of chasing every item on a list. You could spend the entire season farming one item while other upgrades are already in your bags.

# SimulationCraft and Raidbots

SimulationCraft is software that simulates a specified type of combat by following its instructions and reports the result as DPS.

Raidbots is a website that runs SimulationCraft in the cloud using the input you provide and returns the result.

Do not confuse Raidbots with SimulationCraft: Raidbots is not the simulator itself.

You can download the SimulationCraft build for version 11.2.5 here: http://downloads.simulationcraft.org/nightly/simc-1205.01.ac79c0f-win64.7z

You will also need the SimulationCraft addon in the game. It exports a string with your gear, which you can paste into the program or Raidbots.

To prepare your character data, install the SimulationCraft addon in the game and enter `/simc`. The addon creates a string containing your gear and talents. Paste it into SimC or Raidbots.

# Pawn addon

I do not recommend choosing gear based only on Pawn. The addon compares items using stat weights. If those weights are outdated or calculated for a different build, its recommendation may not suit your character. To compare specific items, run a simulation.
