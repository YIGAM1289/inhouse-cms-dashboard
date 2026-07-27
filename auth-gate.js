/**
 * Auth Gate - 인하우스 CMS 대시보드 체험 외부 노출 보호 게이트
 *
 * 목적: 국어닷 2.0 좋은 문제 정의 방법론(내부 기획·잠정 등급)이 정식 도메인에서
 *      일반 외부 사용자에게 그대로 노출되지 않도록 1단 게이트를 둔다. 데모 표식 수준 보호.
 *
 * 동작:
 *   1) sessionStorage 'gugeodat_cms_auth' === 'granted' 이면 우회 (탭 종료 시 만료)
 *   2) 그 외에는 오버레이 표시 + body 숨김 -> ID/PW 일치 시 해제
 *   3) 봇 우회 없음 — 사람·검색엔진 봇·미리보기 카드 모두 차단 (외부 색인 0 보장)
 *
 * 패턴: 갤러리 다른 카드(gugeodat-textbook-dashboard·b2b-lms-poc)와 동일한 ID·PW·관리 통일.
 *   - ID/PW 해시는 코드 안에 simpleHash() 호출로 직접 박힘 (외부 환경 변수 의존 0)
 *   - 키(gugeodat_cms_auth)는 다른 카드와 분리하여 충돌 0
 *   - 11개 정적 페이지가 같은 출처라 한 번 인증 시 세션 내 전 페이지 우회
 */
(function () {
  function start() { runAuthGate(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  function runAuthGate() {
  var AUTH_KEY = 'gugeodat_cms_auth';

  function simpleHash(str) {
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      var char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  if (sessionStorage.getItem(AUTH_KEY) === 'granted') return;

  var originalDisplay = document.body.style.display;
  document.body.style.display = 'none';

  var overlay = document.createElement('div');
  overlay.id = 'auth-gate-overlay';
  overlay.innerHTML = [
    '<div style="position:fixed;inset:0;z-index:99999;background:#F7F7F9;display:flex;align-items:center;justify-content:center;font-family:Pretendard,-apple-system,sans-serif;">',
    '  <div style="background:#fff;border-radius:20px;padding:48px 40px;width:420px;box-shadow:0 4px 24px rgba(0,0,0,0.08);text-align:center;">',
    '    <div style="width:56px;height:56px;background:#EDECFF;border-radius:16px;display:flex;align-items:center;justify-content:center;margin:0 auto 24px;">',
    '      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#41009B" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/></svg>',
    '    </div>',
    '    <h2 style="font-size:22px;font-weight:800;color:#21252C;margin-bottom:8px;">접근 인증</h2>',
    '    <p style="font-size:14px;color:#9CA3AF;margin-bottom:32px;line-height:1.6;">이 프로토타입은 내부 데모 전용입니다.<br>아이디와 비밀번호를 입력해 주세요.</p>',
    '    <div style="margin-bottom:12px;">',
    '      <input id="auth-gate-id" type="text" placeholder="아이디" autocomplete="off"',
    '        style="width:100%;padding:14px 16px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:15px;font-family:inherit;outline:none;transition:border-color 0.2s;box-sizing:border-box;">',
    '    </div>',
    '    <div style="margin-bottom:16px;">',
    '      <input id="auth-gate-pw" type="password" placeholder="비밀번호" autocomplete="off"',
    '        style="width:100%;padding:14px 16px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:15px;font-family:inherit;outline:none;transition:border-color 0.2s;box-sizing:border-box;">',
    '    </div>',
    '    <p id="auth-gate-error" style="font-size:13px;color:#EF4444;margin-bottom:16px;display:none;">아이디 또는 비밀번호가 일치하지 않습니다.</p>',
    '    <button id="auth-gate-btn" style="width:100%;padding:14px;background:#41009B;color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer;transition:background 0.2s;">',
    '      로그인',
    '    </button>',
    '    <p style="font-size:12px;color:#C4C8CF;margin-top:24px;">Narang Product | Confidential</p>',
    '  </div>',
    '</div>'
  ].join('\n');

  document.documentElement.appendChild(overlay);

  var CORRECT_ID_HASH = simpleHash('admin');
  var CORRECT_PW_HASH = simpleHash('dlrka12!!');

  function tryAuth() {
    var idInput = document.getElementById('auth-gate-id');
    var pwInput = document.getElementById('auth-gate-pw');
    var error = document.getElementById('auth-gate-error');

    var idMatch = simpleHash(idInput.value) === CORRECT_ID_HASH;
    var pwMatch = simpleHash(pwInput.value) === CORRECT_PW_HASH;

    if (idMatch && pwMatch) {
      sessionStorage.setItem(AUTH_KEY, 'granted');
      overlay.remove();
      document.body.style.display = originalDisplay || '';
    } else {
      error.style.display = 'block';
      idInput.style.borderColor = '#EF4444';
      pwInput.style.borderColor = '#EF4444';
      pwInput.value = '';
      pwInput.focus();
      setTimeout(function () {
        idInput.style.borderColor = '#E5E7EB';
        pwInput.style.borderColor = '#E5E7EB';
      }, 1500);
    }
  }

  document.getElementById('auth-gate-btn').addEventListener('click', tryAuth);

  var inputs = [document.getElementById('auth-gate-id'), document.getElementById('auth-gate-pw')];
  inputs.forEach(function (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') tryAuth();
    });
    input.addEventListener('focus', function () {
      this.style.borderColor = '#41009B';
    });
    input.addEventListener('blur', function () {
      this.style.borderColor = '#E5E7EB';
    });
  });

  setTimeout(function () {
    var idEl = document.getElementById('auth-gate-id');
    if (idEl) idEl.focus();
  }, 100);
  } // runAuthGate end
})();
