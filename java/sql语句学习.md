## sql 语句学习

```java
public interface SysEnterpriseMapper extends BaseMapper<SysEnterprise> {
    /** 候选只选固定字段，先去重再按匹配程度和字段值排序，不查询已删除企业。 */
    @Select("""
        <script>
        SELECT suggestion FROM (
            SELECT DISTINCT
            <choose>
                <when test="field == 'name'">enterprise_name</when>
                <otherwise>credit_code</otherwise>
            </choose> AS suggestion
            FROM sys_enterprise WHERE deleted = #{notDeleted}
            <if test="namePattern != null">AND LOWER(enterprise_name) LIKE #{namePattern} ESCAPE '!'</if>
            <if test="creditCodePattern != null">AND LOWER(credit_code) LIKE #{creditCodePattern} ESCAPE '!'</if>
        ) AS candidates
        ORDER BY CASE WHEN LOWER(suggestion) = #{keyword} THEN 0
                      WHEN LOWER(suggestion) LIKE #{prefixPattern} ESCAPE '!' THEN 1 ELSE 2 END,
                 suggestion ASC
        LIMIT #{limit}
        </script>
        """)
    List<String> selectSuggestions(@Param("field") String field, @Param("keyword") String keyword,
        @Param("namePattern") String namePattern, @Param("creditCodePattern") String creditCodePattern,
        @Param("prefixPattern") String prefixPattern, @Param("limit") int limit, @Param("notDeleted") int notDeleted);

}
```

##