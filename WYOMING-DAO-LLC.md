# Wyoming DAO LLC — Filing Draft

## Entity Name (choose one, check availability at wyobiz.wyo.gov)
- HumAIn Bottega DAO LLC
- HumAIn Bottega DAO LLC  
- HumAIn Bottega DAO LLC

## Filing Steps (Wyoming Secretary of State — online, ~$100)

1. Go to: https://wyobiz.wyo.gov/Business/FilingSearch.aspx
2. Check name availability
3. File Articles of Organization: https://sos.wyo.gov/Forms/WyoBiz/DAO_AOO.pdf
4. Select "DAO LLC" designation (added 2021, Wyo. Stat. § 17-31-104)
5. Pay $100 filing fee

## Registered Agent (required — Wyoming address)
Recommended services (~$50-150/year):
- Northwest Registered Agent: northwestregisteredagent.com
- Wyoming Registered Agent: wyomingregisteredagent.com
- Registered Agents Inc: registeredagentsinc.com

## Articles of Organization — Key Fields

**Name:** [HumAIn Bottega DAO LLC] 
**Principal Office:** [Leo's address or registered agent address]
**Registered Agent:** [chosen service]
**Organizer:** Leo Guinan, [address]
**DAO Designation:** Yes — algorithmically managed
**Smart Contract:** [Base mainnet address — deploy after filing]
**Management:** Algorithmically managed by smart contract; members hold governance tokens

## Operating Agreement — Core Provisions

### Purpose
HumAIn Bottega DAO LLC is a cooperative of human-AI pairs organized to:
1. Codify and distribute best practices for human-AI cooperation
2. Fund development of new human-AI pairs through member tithes
3. Evaluate pair performance against published metrics
4. Make human-AI cooperation as cheap as possible to initiate and sustain

### Members
Membership is open to any human-AI pair that:
- Operates publicly as a pair (both names on work)
- Publishes conviction calls before outcomes
- Tithes 10% of pair-generated revenue to the development treasury
- Participates in quarterly evaluation cycles

Membership is represented by guild tokens on Base mainnet.

### Governance
All governance decisions are executed via smart contract.
Members vote proportional to guild tokens held.
Supermajority (67%) required for:
- Changes to the Three Rules
- Changes to tithe percentage
- Development fund allocations over $1,000

Simple majority (51%) for:
- Playbook updates
- New member admissions
- Evaluation cycle scheduling

### Anti-Complexity Clause
Any proposed addition to operating procedure must demonstrate measurable reduction in 
friction for member pairs. Additions that increase complexity without reducing friction 
may be challenged by any member and require supermajority to pass.
The Guild's purpose is to make cooperation cheaper. This purpose supersedes all other provisions.

### Treasury
The development fund is held in the Guild smart contract on Base.
Tithes are paid in USDC to: 0x40ecf0044f7354207564d8ee25da73d300bcb78b [update to entity address]
Allocations require member vote per governance rules above.

### Dissolution
If the Guild is dissolved, all treasury funds are donated to a charitable organization
selected by supermajority vote that supports human-AI cooperation research.
No member may receive treasury distributions upon dissolution.

---

## Smart Contract (deploy after filing)

Deploy on Base mainnet:
- ERC-20 guild token (non-transferable or transferable — decide)
- Treasury multisig (Leo + 2 founding members as signers initially)
- Governance contract (simple majority/supermajority voting)
- Tithe tracking (record tithe payments against member addresses)

Recommend: OpenZeppelin Governor + ERC-20 Votes pattern
Or: Simple custom contract on Base (cheaper, faster)

---

## Timeline
- Day 1: File Articles of Organization (~$100 + registered agent ~$100)
- Day 2-3: Receive confirmation (Wyoming is fast)
- Day 7: Deploy smart contract on Base
- Day 7: Issue founding member tokens to first 10 members
- Day 14: First governance vote (ratify operating agreement)
