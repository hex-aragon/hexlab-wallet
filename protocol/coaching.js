function eps(){read('eps/intro')}
function hexArchive(){page(5);history.replaceState(null,'','#coaching');app.innerHTML=`<article class="reader"><small>HEX LABS　 /　 MODULE 01</small>
<h2>Engine API · 정본 체인 선택</h2>
<p>12월 23–24일 코칭 · 로컬 모의 데이터만 사용하세요. Use mock data only.</p>
<div class="row"><button onclick="eps()">EPS 소개 · 한영 대조</button><button onclick="read('wiki/EL/engine-api')">Engine API 교재</button><a href="https://github.com/ethereum/execution-apis/blob/main/src/engine/paris.md">Engine API 명세 ↗</a><a href="https://github.com/paradigmxyz/reth">Reth ↗</a></div>
<h3>12.23　블록 검증과 포크 선택</h3>
<p>같은 부모 P에서 나온 A와 B가 모두 유효할 수 있다. 실행 계층은 newPayload로 실행을 검증한다. 합의 계층은 forkchoiceUpdated로 선택한 head와 safe, finalized를 전달한다. getPayload는 앞서 생성을 요청한 페이로드를 가져온다.</p>
<p class="en">Two siblings can both be valid. The execution layer validates payloads. The consensus layer communicates its choice via forkchoiceUpdated. getPayload retrieves a payload built on request.</p>
<div class="call"><b>20분 · Rust state machine</b><p>높이와 ID를 분리한다. 두 VALID 결과를 저장하되 head는 P로 유지한다. B를 선택하면 head가 B로 바뀌고, 미확인 head를 요청하면 SYNCING을 반환하게 한다. 무효인 블록으로 전환하지 않는지도 확인한다.</p><p class="en">Use distinct IDs at equal heights. Store both valid siblings, retain P until B is selected, return SYNCING for an unknown head and reject an invalid block.</p></div>
<pre>#[derive(Debug, PartialEq)]
enum PayloadStatus { Valid, Invalid, Syncing }
type BlockId = u64;
#[derive(Debug, Clone, PartialEq)]
struct ForkChoiceState {
    head: BlockId, safe: BlockId, finalized: BlockId,
}</pre>
<p>선택 60분 · Reth에서 RPC 진입점, 엔진 전달, 실행 결과 저장, 정본 갱신 경로를 추적한다. 커밋과 파일 경로를 남긴다.</p>
<p class="en">Trace RPC dispatch, engine handling, result storage and canonical updates. Record the commit and file paths.</p>
<pre>git rev-parse HEAD
rg -n 'fork_choice_updated|new_payload|ForkchoiceState' crates</pre>
<details><summary>구술 · 왜 모든 블록을 검증해도 정본을 고를 수 없을까? <br>Why can’t execution validity alone determine the canonical head?</summary>실행 규칙만으로 유효한 두 분기의 우열을 결정할 수 없다. 합의 계층의 선택이 필요하다. Both branches can satisfy execution rules. Consensus supplies fork choice.</details>
<pre>use std::collections::HashMap;
type Parents = HashMap&lt;BlockId, BlockId&gt;;
enum ForkChoiceError {
    InvalidForkChoice, UnknownHead
}</pre><h3>12.24　원자적 갱신과 재조직 · Atomic updates and reorgs</h3>
<p>공통 조상 100에서 A와 B가 갈라진다. 102B가 유효해도 101A는 그 조상이 될 수 없다. 이때 -38002는 잘못된 포크 선택 상태를 가리킨다. SYNCING은 검증에 필요한 데이터가 부족한 경우다. 클라이언트의 재조직 깊이 제한 초과는 -38006이다.</p>
<p class="en">Both branches descend from 100. A valid 102B cannot have 101A as its safe ancestor. Distinguish inconsistent fork choice (-38002), missing data (SYNCING) and excessive reorg depth (-38006).</p>
<div class="call"><b>20분 · Rust validator</b><p>HashMap에 부모 관계를 저장하고 is_ancestor를 구현한다. 모든 조건을 확인한 뒤 상태 전체를 한 번에 교체한다. 아래 5가지 경우와 실패 전후 상태가 같은지 테스트한다.</p><p class="en">Build a parent map and an ancestry check. Replace state atomically after validation. Test all five cases and assert unchanged state on rejection.</p></div>
<pre>head    safe   finalized   expected
102A    101A      100      VALID
102B    101B      100      VALID
102B    101A      100      -38002
102A    101B      100      -38002
?       101A      100      SYNCING</pre>
<p>선택 60분 · 고정된 Reth 커밋에서 검증 실패 경로와 메모리·저장소 간 정합성 처리 지점을 찾는다.</p><p class="en">Locate validation failures and memory/storage consistency handling at a pinned Reth commit.</p>
<pre>rg -n 'InvalidForkchoiceState|make_canonical|is_ancestor' crates</pre>
<details><summary>구술 · 일부 필드만 반영하면 어떤 일이 생길까?<br>What can go wrong if fork choice updates are only partially applied?</summary>서로 다른 분기의 head와 safe가 섞인다. 지갑은 재조직으로 제외된 입금을 다시 확인해야 한다. Mixed branches can mislead a wallet. Recheck deposits removed by a reorg.</details>
<p>통과 기준 · 두 실습 테스트 결과, 실패 시 상태 보존, 영어 설명 60초를 남긴다. Pass with both test reports, unchanged state on failure and a 60-second explanation.</p>
<button onclick="study(0,true)">01 실습 기록하기 →</button></article>`}
const hexTopics=[
"컴퓨터 구조|Computer architecture|CPU 캐시와 SIMD가 연속 메모리 접근에 미치는 영향을 배열과 연결 리스트로 비교한다.|Benchmark contiguous and linked reads.",
"운영체제|Operating systems|mmap의 첫 접근과 반복 접근을 구분해 페이지 폴트, 파일 I/O, 스케줄링 지연을 기록한다.|Compare cold and warm reads.",
"Rust 심화|Advanced Rust|소유권과 수명으로 참조 범위를 표시하고 Pin과 unsafe가 요구하는 불변식을 설명한다.|Document pinning and safety invariants.",
"동시성|Concurrency|Tokio 작업 간 공유 상태에서 원자적 카운터와 복합 상태 잠금을 구분한다. 메모리 순서를 선택한 근거를 적는다.|Justify atomic ordering and lock scope.",
"분산시스템|Distributed systems|Gossip 지연과 네트워크 분할을 구별하고 CAP, BFT, FLP가 각각 다루는 가정을 비교한다.|Separate safety, availability and liveness assumptions.",
"응용 암호학|Applied cryptography|공개 테스트 벡터로 해시, 전자서명 검증, 머클 포함 증명의 입력과 출력을 구분한다.|Verify public test vectors with standard libraries.",
"이더리움 구조|EL, CL and Engine API|새 블록 수신에서 정본 선택까지 호출 순서를 그린다.|Trace validation and fork choice.",
"자료구조|MPT, RLP, SSZ, Bloom|상태 트라이 경로, 실행 계층 인코딩, 합의 직렬화, 로그 후보 필터의 용도를 구분한다.|Explain why a Bloom hit requires verification.",
"네트워크|DevP2P, RLPx, discovery|피어 발견부터 연결과 메시지 교환까지 경계를 그린다.|Trace a peer session.",
"합의|Gasper|LMD-GHOST의 head와 Casper FFG의 체크포인트 최종성이 달라지는 예를 그린다.|Compare head selection and finality.",
"트랜잭션|TxPool and EIP-1559|nonce 공백, base fee, fee cap과 tip이 포함 가능성에 미치는 영향을 표로 만든다.|Model nonce gaps and fee eligibility.",
"가상 머신|EVM|Stack, Memory, Storage를 분리하고 한 명령씩 스택 전후와 가스를 기록한다.|Trace opcodes, stack and gas.",
"Solidity 심화|ABI, Yul and storage|ABI 인코딩과 저장 슬롯 배치를 비교하고 인라인 어셈블리의 메모리 가정을 적는다.|Compare calldata and storage layouts.",
"컨트랙트 설계|Proxy, Diamond, Factory, CREATE2|생성 주소 결정과 호출 위임을 구분하고 업그레이드 전후 저장소 호환성을 확인한다.|Check storage compatibility across upgrades.",
"컨트랙트 검증|Foundry|단일 입력 퍼징과 상태 기반 불변식 테스트로 누적 지출 한도를 검증한다.|Fuzz payment sequences against a reference model.",
"Reth 코어|Pipeline, Provider, MDBX, REVM|실행부터 저장까지의 경로와 unwind 시 복구할 데이터를 구분한다.|Trace execution, persistence and unwind.",
"블록 생성|Builder, proposer, MEV, PBS|블록 구성과 제안 책임을 구분하고 지연이 끼치는 영향을 설명한다.|Map roles and timing constraints.",
"확장성|Rollups, DA and blobs|데이터 가용성과 실행 유효성을 구분하고 롤업의 데이터 게시 경로를 그린다.|Trace data publication and validation.",
"계정 추상화|ERC-4337, EIP-7702, EIP-712|사용자 작업, 코드 위임, 구조화된 메시지의 역할과 nonce 범위를 비교한다.|Compare authorization scopes.",
"지갑 보안|Wallet security|키 관리와 정책 검증, 물리 승인 경계를 정의하고 요청 변경 시 승인을 폐기한다.|Invalidate consent when intent changes.",
"피지컬 AI|Local LLM, MCU, embedded Rust|모델 출력은 제안으로만 처리한다. 모의 화면과 버튼으로 재시작 후 대기 상태를 확인한다.|Test mock device resets.",
"오픈소스 기여|Reth contributions|고정 커밋, 재현 절차, 수정 전후 테스트와 리뷰 대응을 영문 PR 초안에 담는다.|Prepare a local regression report.",
"연구개발|Research and specifications|논문과 EIP의 가정에서 검증 가능한 가설과 반례를 분리한다.|Turn claims into reproducible experiments.",
"그랜트|Grant proposal|공개 명세, 테스트 벡터, 참조 구현의 마일스톤과 예산 및 합격 기준을 영문으로 쓴다.|Define public deliverables and acceptance criteria."
]
const hexQuestions=[
["왜 블록 헤더에 stateRoot 32바이트를 넣을까?","Why commit to state with a 32-byte root?","전체 상태를 매 블록에 복제하지 않고도 실행 결과를 비교할 수 있다. 신뢰하는 루트와 경로 증명으로 특정 계정이나 슬롯을 검증할 수 있다. 루트만으로 상태 전체를 복원할 수는 없다.","A root commits to state and supports proofs. It cannot reconstruct the data."],
["Counter에서 count += 1은 어디에 기록되고 어떤 명령을 사용할까?","Where does the increment persist and which opcodes matter?","일반적인 컴파일 결과는 SLOAD로 슬롯을 읽고 스택에서 ADD를 수행한 뒤 SSTORE로 기록한다. 메모리는 호출 프레임의 임시 공간이다. Solidity 0.8의 기본 오버플로 검사와 최적화에 따라 분기와 명령 순서는 달라진다.","Expect a storage read, stack arithmetic and a storage write. Inspect the actual compiler output."],
["동일 블록을 실행한 Geth와 Reth의 stateRoot가 다르면?","How would you isolate a state-root mismatch?","부모 상태, 포크 규칙과 블록 환경부터 맞춘다. 중간 상태를 비교해 최초 차이를 찾고 시스템 처리와 출금까지 대조한다. 헤더와 계산값이 다른 클라이언트는 그 블록을 유효하다고 처리할 수 없다.","Align pre-state and fork rules, then locate the first divergent transition."],
["Arc, Mutex, RwLock, AtomicU64를 각각 어디에 쓸까?","Which Rust primitive fits each shared resource?","Arc는 공유 소유권, Mutex는 복합 상태의 배타 갱신, RwLock은 동시 읽기, AtomicU64는 독립된 수치 갱신에 적합하다. 여러 원자 변수만으로 일관된 스냅샷이 보장되지는 않는다.","Shared ownership alone does not synchronize mutation. Protect related fields together."],
["CALL, DELEGATECALL, STATICCALL의 실행 문맥은?","Compare caller, value, storage and write permissions.","A가 B를 호출할 때 CALL은 sender=A, value=전달액, 주소와 저장소=B다. DELEGATECALL은 A 프레임의 sender와 value를 유지하며 A 주소와 저장소에서 B 코드를 실행한다. STATICCALL은 sender=A, value=0, 주소와 저장소=B이며 상태 변경을 금지한다. 상위의 정적 실행 제한은 하위 호출에도 적용된다.","CALL uses the callee’s state. DELEGATECALL preserves the current context. STATICCALL enforces read-only execution throughout the subtree."]]
function hexCourse(n=0){
const labels=['상태 전이','진단 5문제','12.23–24','12.25','24개 주제','프로젝트 8개']
if(n===2)hexArchive()
else{page(5);history.replaceState(null,'','#coaching');app.innerHTML='<article class="reader"></article>'}
let root=app.querySelector('article')
root.insertAdjacentHTML('afterbegin','<small>HEX LABS　/　CORE + CONTRACTS</small><h2>이더리움 코어와 스마트 컨트랙트</h2><div class="row">'+labels.map((l,i)=>btn('hexCourse('+i+')',l,n===i?'on':'')).join('')+'</div><hr style="border:0;border-top:1px solid #dae4de;margin:22px 0">')
if(n===2)return
let body=''
if(n===0)body=`<small>12.26　/　STATE TRANSITION</small><h2>한 줄의 Solidity가 블록에 남는 과정</h2>
<p>이더리움 실행 계층은 같은 초기 상태와 입력, 블록 환경, 포크 규칙에서 같은 결과를 내야 한다. Geth와 Reth가 서로 다른 언어로 구현돼도 이 조건은 같다.</p>
<p class="en">Given the same pre-state, inputs, block context and fork rules, execution must be deterministic.</p>
<div class="call"><strong>σₜ₊₁ = Υ(σₜ, T)</strong><p>σₜ는 실행 전 전체 상태, T는 트랜잭션, Υ는 상태 전이 함수, σₜ₊₁은 실행 후 상태다. 블록 환경과 포크 규칙은 고정했다고 가정한 식이다.</p><span class="en">The transition function maps the pre-state and transaction to a post-state under fixed rules.</span></div>
<pre>pragma solidity ^0.8.20;
contract Counter {
    uint256 public count;
    function increment() external {
        count += 1;
    }
}</pre>
<h3>실행 흐름 · Execution trace</h3>
<ol><li>사용자 요청 → TxPool → 블록 빌더 → 실행 페이로드. 로컬 풀을 거치지 않는 거래도 있다.</li><li>실행 클라이언트가 부모 상태에서 트랜잭션을 순서대로 처리한다. 성공한 호출에서 슬롯 0의 값이 7에서 8로 바뀐다.</li><li>저장소 트라이 루트가 바뀌고 계정 데이터에 반영된다. 송신자 nonce와 수수료 변화도 전체 상태에 포함된다.</li><li>블록의 나머지 처리까지 끝낸 후 계산한 stateRoot를 헤더와 비교한다. 합의 클라이언트가 Engine API로 포크 선택을 전달한다.</li></ol>
<p class="en">Payload → ordered execution → contract storage root → account update → block post-state root. Fork choice selects the canonical branch.</p>
<h3>분기 실험 · Fork experiment</h3>
<p>부모 P에서 count=7이다. A는 증가 호출을 포함하고 B는 이 계약을 건드리지 않는다. 두 자식은 모두 유효하다.</p><div class="row"><button onclick="hexHead('P')">부모 P</button><button onclick="hexHead('A')">Head A</button><button onclick="hexHead('B')">Head B</button></div><div id="hexHeadValue" aria-live="polite" class="call">P · count = 7</div>
<p>20분 · A에서 B로 전환할 때 슬롯 값과 결제 UI에 표시할 포함 상태를 설명해 보자. 같은 count가 같은 전체 상태를 뜻하지 않는 이유도 적는다.</p><p class="en">Explain a reorg from A to B and why equal counter values do not imply equal global roots.</p>
<p>60분 · 로컬 Foundry 테스트에서 7→8과 최대값에서의 revert를 비교한다. 컴파일러 버전, 최적화 옵션, 슬롯 전후 값과 실행 추적을 기록한다.</p><p class="en">Compare a successful increment with overflow in local Foundry tests. Record compiler settings and storage traces.</p>
<div class="row"><button class="dark" onclick="hexCourse(1)">Q1부터 풀기 →</button><button onclick="read('wiki/EL/evm')">EVM 한영 교재</button><button onclick="read('wiki/EL/clients/reth')">Reth 구조</button></div>`
if(n===1)body='<h3>실력 진단 · Self-assessment</h3><p>답을 먼저 적고 해설을 펼치세요. 이 브라우저에만 자동 저장됩니다. 개인키와 개인정보는 입력하지 마세요.</p>'+hexQuestions.map(([q,e,a,b],i)=>'<section><h3>Q'+(i+1)+'　'+q+'</h3><p class="en">'+e+'</p><textarea aria-label="Q'+(i+1)+' 답변" oninput="localStorage.setItem(\'hex.q.'+i+'\',this.value)">'+esc(localStorage.getItem('hex.q.'+i)||'')+'</textarea><details><summary>해설 보기 · Review</summary>'+pair(a,b)+'</details></section>').join('')

if(n===3)body=`<h2>RPC가 실패해도 head는 바뀔 수 있다</h2><p class="en">An RPC error does not necessarily imply rollback.</p>
<p>Paris 명세의 forkchoiceUpdatedV1에서 유효한 새 자식 101을 선택하는 경우를 보자. 포크 선택 상태 전체를 원자적으로 바꾼 다음 블록 생성 속성을 확인한다. 속성 검사가 실패해도 이미 적용한 선택은 유지된다.</p>
<p class="en">The fork choice update commits before payload attributes are checked. Invalid attributes prevent a new build.</p>
<pre>#[derive(Debug, PartialEq)]
struct EngineState {
    head: u64,
    build_started: bool,
}
#[derive(Debug, PartialEq)]
enum EngineError {
    InvalidForkChoice,
    InvalidPayloadAttributes,
}</pre>
<h3>20분 · Rust regression tests</h3>
<p>각 행에서 head=100, build_started=false로 초기화한다. 새 head의 시간은 1000이다. 마지막 행만 safe가 다른 분기에 있다.</p><p class="en">Reset the mock for each row. Only the last case has a conflicting safe block.</p>
<pre>timestamp   response   head   new build
1012        VALID       101     yes
1000        -38003      101     no
 999        -38003      101     no
None        VALID       101     no
1012*       -38002      100     no</pre>
<pre>assert_eq!(result, Err(EngineError::InvalidPayloadAttributes));
assert_eq!(state.head, 101);
assert!(!state.build_started);</pre>
<h3>60분 · Trace Reth</h3><pre>git rev-parse HEAD
rg -n 'InvalidPayloadAttributes|validate_payload_attributes' crates
rg -n 'fork_choice_updated|PayloadBuilderHandle' crates</pre>
<p>상태 반영, 속성 검사, RPC 오류 변환 순서를 파일과 함수명으로 증명한다. 결제 응답이 유실되면 재전송 전 기존 요청의 처리 결과를 확인한다.</p><p class="en">Trace state changes, attribute checks and error mapping. Reconcile a broadcast before retrying it.</p>
<div class="call">60초 구술 · -38002와 -38003에서 무엇이 유지되는가?<br>Can fork choice succeed when the RPC returns an error? Compare both codes.</div>
<a href="https://github.com/ethereum/execution-apis/blob/main/src/engine/paris.md">Paris 원문 ↗</a>`
if(n===4)body='<h3>24개 심화 주제 · Study roadmap</h3><p>기존 실습 모듈 12개를 뒷받침하는 학습 지도입니다. 제목을 눌러 과제를 확인하세요.</p>'+hexTopics.map((s,i)=>{let [t,e,a,b]=s.split('|');return '<details><summary>'+num(i)+'　'+t+' · '+e+'</summary>'+pair(a,b)+'</details>'}).join('')
if(n===5)body='<h3>구현 프로젝트 · Build portfolio</h3><p>모의 입력과 로컬 테스트만 사용합니다. 각 결과물에 재현 명령과 예상 출력을 남기세요.</p>'+[
['Mini Ethereum · Rust','블록 재실행 후 상태 비교','Replay the same block twice from identical snapshots.'],
['Mini EVM · Rust','스택 명령과 저장 슬롯 추적','Trace stack and storage changes per opcode.'],
['Mini TxPool · Go','nonce 순서와 교체 정책 테스트','Test nonce gaps and replacement rules.'],
['Mini Blockchain Explorer · Go','재조직 때 정본 인덱스 복구','Rebuild the canonical index after a reorg.'],
['Ethereum State Inspector · Rust','계정과 슬롯 변경 비교','Compare account and storage diffs.'],
['Smart Contract Test Lab · Solidity','상태 기반 불변식 검사','Check invariants across call sequences.'],
['Reth Extension · Rust','정본 변경 관측과 재시작 테스트','Observe canonical updates and test restarts.'],
['HEX Agent Wallet · Rust / C / Solidity','모델 제안, 정책 검증, 기기 승인 분리와 공개 테스트 벡터','Separate proposals, policy checks and mock device consent.']
].map(([t,a,b])=>'<div class="call"><b>'+t+'</b>'+pair(a,b)+'</div>').join('')
root.insertAdjacentHTML('beforeend',body+'<hr><button onclick="study(0,true)">모듈 01 연구 기록 →</button>')
}
function hexHead(x){$('hexHeadValue').textContent=x+' · count = '+(x==='A'?'8 · 증가 호출 포함 / Included':'7 · 증가 호출 미포함 / Not included')}
function daily(){hexCourse(0)}
