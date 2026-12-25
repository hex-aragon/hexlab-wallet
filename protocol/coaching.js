function eps(){read('eps/intro')}
function daily(){page(5);history.replaceState(null,'','#coaching');app.innerHTML=`<article class="reader"><small>HEX LABS　 /　 MODULE 01</small>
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
<h3>12.24　원자적 갱신과 재조직 · Atomic updates and reorgs</h3>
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
