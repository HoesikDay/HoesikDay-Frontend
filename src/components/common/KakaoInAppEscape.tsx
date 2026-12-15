/**
 * 카카오톡 인앱 브라우저로 열리면 기기 브라우저로 넘기는 스크립트.
 *
 * 화면이 그려지기 전에 넘겨야 해서 React 코드가 아니라 <head>의 인라인 스크립트로 둔다.
 * (브라우저가 HTML을 읽는 즉시 실행된다.) 카카오톡에서 링크를 열면 항상 새로 불러오기라
 * 페이지 안 이동(<Link>)은 신경 쓰지 않아도 된다.
 *
 * - 아이폰: kakaotalk://web/openExternal → 사파리
 * - 안드로이드: intent:// → 크롬, 크롬이 없으면 browser_fallback_url(같은 주소)로
 * - 넘기기가 안 되면 아무 일도 없이 카카오톡 안에서 그대로 열린다
 *
 * 크롬이 없을 때 fallback 주소가 다시 카카오톡 안에서 열리면 스크립트가 또 돌아
 * 계속 넘기려 할 수 있어서, 방금(5초 안) 넘겼으면 한 번 쉰다.
 *
 * 이 코드는 번역(빌드) 없이 그대로 들어가므로 오래된 웹뷰에서도 돌게 옛 문법(var·function)만 쓴다.
 */
const SCRIPT = `(function () {
  try {
    var ua = navigator.userAgent;
    if (!/KAKAOTALK/i.test(ua)) return;

    var KEY = "hoesikday:kakaoEscapeAt";
    var last = Number(sessionStorage.getItem(KEY));
    if (last && Date.now() - last < 5000) return;

    var url = location.href;
    var isAndroid = /android/i.test(ua);
    var isIos =
      /iphone|ipad|ipod/i.test(ua) ||
      (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    if (!isAndroid && !isIos) return;

    sessionStorage.setItem(KEY, String(Date.now()));
    if (isAndroid) {
      location.href =
        "intent://" + url.replace(/^https?:\\/\\//, "") +
        "#Intent;scheme=" + location.protocol.replace(":", "") +
        ";package=com.android.chrome" +
        ";S.browser_fallback_url=" + encodeURIComponent(url) +
        ";end";
    } else {
      location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(url);
    }
  } catch (e) {}
})();`;

export default function KakaoInAppEscape() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
