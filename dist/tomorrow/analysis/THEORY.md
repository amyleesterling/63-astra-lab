# Why a single bit likes one ocean more than its mirror

Imagine two feeding grounds with food arriving on the left or right. In one, food usually **switches** sides relative to two meals ago. In the other, it usually **returns** to the side from two meals ago. Both are equally predictable to a creature that remembers its last two meals. Can a creature with room for just one bit do equally well in both?

For the particular circuits in this experiment, the answer is **no**. The difference comes from what a tiny circuit can keep track of. It does not establish a universal law about energy, spacetime or sentience.

| Probability of copying two meals ago | Zero bits | One bit | Two bits |
| --- | ---: | ---: | ---: |
| 0.10 | 50% | 68.18% | 90% |
| 0.50 | 50% | 50% | 50% |
| 0.90 | 50% | 60.53% | 90% |

These are the best **long-run expected accuracies** for fixed deterministic circuits. A finite run or a population evolving over time can behave differently. The calculations here stand apart from the population simulation.

## The timing matters

Draw the first two binary positions $X_0$ and $X_1$ independently and fairly. At each subsequent step, independently copy $X_{t-2}$ with probability $p$, otherwise flip it. Equivalently, two independent chains of positions take turns, one for even times and one for odd times. Each chain stays marginally fair. Adjacent positions are independent, even when positions two steps apart are strongly correlated.

The agent has one state bit $m_t$ and **bets before seeing the food**. Its guess is $g(m_t)$. Then the actual position $X_t$ becomes visible, and the agent writes $m_{t+1}=f(m_t,X_t)$. It gets no external clock, simultaneous view of the preceding position, or additional information from past bets. Its initial bit and circuit are chosen independently of the fresh test stream. The best circuit can differ across values of $p$.

Every update has four binary entries. Every readout has two. In the source code, the bit at position `2*m+x` in the update integer gives the next state. The bit at position `m` in the readout integer gives the guess, numbering bits from zero at the least significant end. Thus the four readouts are constant zero, inversion, identity and constant one in that order. Switching memory off fixes $m=0$.

## The benchmark

With zero bits, the expected success rate is $1/2$. Even access to the previous position alone would yield $1/2$. With two bits, a shift register can store the last two positions. For $t$ at least two, bet on $X_{t-2}$ when $p$ exceeds $1/2$, and on its opposite when $p$ is lower. No longer history can improve on this because the remaining randomness is independent. The two-bit ceiling is therefore $\max(p,1-p)$.

The binary entropy rate per meal is the same at $p$ and $1-p$. Once the first two positions are known, the only new uncertainty at each step is the independent copy-or-flip decision. So the difference in the table is particularly interesting. Even when the total amount of predictable information is matched, a specific architecture can use it more effectively in one environment.

## An exact one-bit strategy

For $0<p<1$, the best one-bit accuracy in this class is

$$
A_1(p) = \frac12 + \frac{|1-2p|}{4(1+p)}.
$$

Consider update 2, which writes 1 only when the new food position is 1 and the previous state is 0. A zero resets the bit. A one toggles it. The bit records **whether the current run of ones has odd length**. It does not simply say where food was last seen.

Let $q_k$ be the probability of a block of $k$ consecutive ones. We have $q_1=1/2$. For $k$ at least two, the first two ones cost a factor of $1/4$, and each additional one must copy the one two places earlier. Thus $q_k=p^{k-2}/4$.

In a stationary stream, the probability of an infinitely long run of ones is zero for these $p$. The indicator of an odd run just before a bet can be written as an alternating sum of indicators for at least one, at least two, at least three consecutive ones, and so on. Requiring the current food also to be 1 extends each block by one. Summing the geometric series gives

$$
\begin{aligned}
E[m_t]&=q_1-q_2+q_3-\cdots=\frac12-\frac{1}{4(1+p)},\\
E[m_t X_t]&=q_2-q_3+q_4-\cdots=\frac{1}{4(1+p)}.
\end{aligned}
$$

With the identity readout the hit rate is therefore

$$
P(m_t=X_t)=\frac12-E[m_t]+2E[m_tX_t]
=\frac12+\frac{1-2p}{4(1+p)}.
$$

Inverting the readout reverses the sign of the advantage. Choose identity below $1/2$ and inversion above it. This proves the claimed accuracy is achievable. To see why no gate does better, we can account for all of them.

## Exhausting the 64 circuits

The constant readouts always score $1/2$ in expectation. Identity and inversion have complementary accuracy. The following classification covers all 16 updates and holds strictly inside the interval $0<p<1$.

| Update codes | What they do | Long-run identity accuracy |
| --- | --- | --- |
| 0, 3, 12, 15 | Ignore the input. They fix, hold or toggle the state. | $1/2$ |
| 5, 10 | Store the previous observation or its complement. | $1/2$ |
| 4, 8, 13, 14 | Latch into a fixed state after seeing a particular symbol. | $1/2$ |
| 6, 9 | Accumulate the parity of ones or zeros. | $1/2$ |
| 2, 11 | Track run parity up to a relabeling of input and state. | $1/2+(1-2p)/[4(1+p)]$ |
| 1, 7 | Relabel either the input or state of gate 2. | $1/2-(1-2p)/[4(1+p)]$ |

For a latch, its triggering symbol eventually occurs with probability one. The long-run state then carries no information about food. For the parity accumulators, a fair independent memory bit remains fair and independent of the food pair because each observation acts as a permutation of the bit. This stationary law is unique. From any state $(X_t,X_{t+1},m_t)$, we can choose $X_{t+2}$ to set the parity three updates later, then choose $X_{t+3},X_{t+4}$ freely. Every such choice has positive probability, so every state reaches every other in three steps.

The food process is invariant under swapping the two port labels. Swapping input labels or state labels alone in gate 2 complements identity accuracy. Swapping both preserves it. Those symmetries give the final four entries. There are exactly four maximizing update/readout pairs when $0<p<1$ and $p$ differs from $1/2$. At $p=1/2$ all 64 tie.

## What happens in a short life?

At the start of each training bout the simulation resets the state to zero. Its held-out test allows 128 unscored observations before 512 scored bets. The following are exact expectations rounded to five decimal places for a circuit fixed before a fresh stream starts.

| Copy probability | Best 128 bets from reset | Best 512 bets after 128 warm-up observations | Best long-run average |
| --- | ---: | ---: | ---: |
| 0.100 | 67.91064% | 68.18182% | 68.18182% |
| 0.900 | 60.40080% | 60.52632% | 60.52632% |
| 0.996 | 69.20551% | 62.43122% | 62.42485% |

At 0.996, latches 13 and 14 win the short test when paired with inversion and identity respectively. They can tell an early streak from the rest of the world. In a very long life, either latch eventually sticks and that advantage disappears. This is one reason a short-lived population might favor a gate absent from the long-run winners. The simulation also carries its training stream across generations. Which genotypes survive can correlate with recent food positions. The short-life column is a benchmark for an independently chosen circuit.

For completeness, let $\mu=P(m_0=1)$, independent of food. At bets 0 and 1, gate 2 using identity has expected accuracy $1/2$. At bet $t$ for $t\ge 2$, unrolling $m_{t+1}=X_t(1-m_t)$ stops the alternating sum after $t$ terms and adds a correction if all $t$ observations were ones. Its expected accuracy is

$$
\frac12+\frac{1-2p}{4}\left[\frac{1-(-p)^{t-1}}{1+p}-\mu(-p)^{t-2}\right].
$$

The script computes every gate directly, including those for which this specific expression does not apply. Its rational probabilities describe an ideal random stream. The simulation uses a finite pseudorandom generator and a 32-bit threshold.

## Boundary cases

At the exact endpoints, the two initial draws determine the entire future. An individual sequence may cycle, and the long-run score can depend on the initial state. We average over the four equally likely starting pairs and then over time, counting a complete period after any transient. With $m_0=0$ the best scores are

| Copy probability | Best accuracy | Winning (update, readout) |
| --- | ---: | --- |
| 0 | 75% | (1, 1), (2, 2), (7, 1), (11, 2) |
| 1 | 75% | (13, 1), (14, 2) |

At $p=1$, the two constant streams and the two alternating streams each occur with probability $1/4$. Gate 14 with identity stays at 0 forever on an all-zero stream. It switches permanently to 1 after the first one. It therefore scores perfectly on the constant streams and half on alternating streams in the long run. The limit of the interior formula as $p$ approaches 1 is only 62.5%. The order in which we let the lifetime grow and the noise vanish matters. With $m_0=1$ the equivalent winning latches at 1 are (4, 1) and (8, 2). With a fresh fair initial state the best average there drops to 62.5%.

## Paying for a bit

If a hit yields one unit of food and an enabled bit costs $c$ each bet, the best enabled circuit has a higher expected long-run net yield than a free fixed guess when

$$
c < \frac{|1-2p|}{4(1+p)}.
$$

At $c=0.14$, a perfectly chosen one-bit circuit earns about **+0.0418** above the free benchmark in the 0.10 ocean and **−0.0347** in the 0.90 ocean. This compares expected food yields. Reproductive success also depends on finite lifetimes, nonlinear reproductive weights, mutation, competition and drift. The inequality alone cannot tell us which circuits a population will actually find or retain.

## Reproduce the calculations

Run from the folder containing this document. Only the Python 3 standard library is needed.

```sh
python3 verify.py
python3 verify.py --p 0.996 --steps 128 --all
python3 verify.py --p 0.996 --burn 128 --steps 512 --all
python3 verify.py --p 1 --initial 1 --all
```

The verifier uses exact rational arithmetic on eight bookkeeping states $(X_t,X_{t+1},m_t)$. The first two entries are hidden from the readout. For a finite test it propagates state probabilities and averages only the scored window. For long-run tests it finds closed communicating classes, solves for each stationary distribution, then weights each by its probability of being reached from the specified initialization. This gives the expected time average even for reducible or periodic chains. A separate check follows deterministic cycles at the endpoints. Another enumerates all length-six food sequences for short tests. The script checks agreement with the proof, the transient formula and these independent counts.
