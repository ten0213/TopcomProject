# 관리자 계정 로그인 오류 해결 방법

현재 발생하는 오류(`Null value was assigned to a property [isApproved]`)는 데이터베이스 내 관리자 계정의 승인 상태(`isApproved`)가 `NULL`로 설정되어 있어 발생합니다. 백엔드 코드(`My Page` 등)가 이 값을 primitive type(`boolean`)으로 처리하려고 할 때 값이 없어 오류가 발생합니다.

이 문제는 프론트엔드 수정으로는 해결할 수 없으며, **백엔드 또는 데이터베이스**에서 해결해야 합니다.

## 해결 방법 1: H2 데이터베이스 콘솔에서 직접 수정 (추천)

서버가 실행 중일 때 H2 콘솔에 접속하여 관리자 계정을 강제로 승인 처리합니다.

1.  브라우저에서 **[http://localhost:8088/h2-console](http://localhost:8088/h2-console)** 접속
2.  JDBC URL 등 접속 정보 입력 후 연결
3.  아래 SQL 쿼리를 실행:

```sql
-- 테이블 이름이 'users'라고 가정 (다를 경우 'user' 또는 entity @Table 이름 확인)
UPDATE users
SET is_approved = true
WHERE username = 'admin';
```

4.  쿼리 실행 후 다시 로그인 시도

---

## 해결 방법 2: 백엔드 초기화 코드 수정 (재발 방지)

서버 코드를 수정할 수 있다면, 관리자 계정을 생성하는 초기화 로직(예: `DataSeeder`, `AppInitializer`)을 수정해야 합니다.

**수정 예시:**
```java
// User 생성 로직 부분
User admin = new User("admin", ...);
admin.setRole(Role.ADMIN);
admin.setIsApproved(true); // 이 부분 추가!
userRepository.save(admin);
```

이 코드를 추가하고 서버를 재시작하면 관리자 계정이 항상 승인된 상태로 생성됩니다.
