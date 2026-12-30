/**
 * The warehouse, opened up: real SQL on the project's own sample files.
 *
 * repair  Four steps copied from the warehouse repo (scripts/silver and
 *         scripts/gold), shortened to the columns shown. The rows are real rows
 *         of the sample files, before and after that step.
 * ask     Four questions for the star schema. These queries were written for this
 *         page and aren't in the repo. Their results come from loading the sample
 *         files, running the repo's own Silver and Gold SQL, then the query.
 *
 * A cell that starts with "!" is marked: wrong in a "before" table, repaired in an
 * "after" table. In `rows` of a question the last entry is the length of its bar, 0 to 1.
 */
export const repair = {
  title: 'Dirty row in, clean row out',
  text: 'Real rows from the sample files, and the SQL that repairs them.',
  credit: ['The build follows ', 'DataWithBaraa’s open SQL warehouse project', ', which is free to use with credit.', 'https://github.com/DataWithBaraa/sql-data-warehouse-project'],
  items: [
    {
      tab: 'Keep the newest', title: 'One customer, three records', file: 'proc_load_silver.sql',
      text: 'The CRM saved this customer three times, a little fuller each day. Rows are numbered from newest to oldest inside each customer, and only number 1 goes on.',
      count: ['10', 'of 18,494 customer rows were repeats or had no id'],
      before: { head: ['cst_id', 'first name', 'gender', 'created'], rows: [['29466', '!empty', '!empty', '25 Jan 2026'], ['29466', 'Lance', '!empty', '26 Jan 2026'], ['29466', 'Lance', 'M', '27 Jan 2026']] },
      after: { head: ['cst_id', 'first name', 'gender', 'created'], rows: [['29466', 'Lance', '!Male', '27 Jan 2026']] },
      sql: `SELECT cst_id,
  TRIM(cst_firstname) AS cst_firstname,
  CASE
    WHEN UPPER(TRIM(cst_gndr)) = 'F' THEN 'Female'
    WHEN UPPER(TRIM(cst_gndr)) = 'M' THEN 'Male'
    ELSE 'n/a'
  END AS cst_gndr,
  cst_create_date
FROM (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY cst_id
      ORDER BY cst_create_date DESC
    ) AS flag_last
  FROM bronze.crm_cust_info
  WHERE cst_id IS NOT NULL
) t
WHERE flag_last = 1;`,
    },
    {
      tab: 'Mend the dates', title: 'Versions that ended before they began', file: 'proc_load_silver.sql',
      text: 'The end dates in the file can’t be right, so they are thrown away. LEAD looks at the next version of the same product, and each version ends the day before that one starts.',
      count: ['200', 'of 397 product versions ended before they started'],
      before: { head: ['product', 'cost', 'starts', 'ends'], rows: [['AC-HE-HL-U509', '12', '1 Jul 2011', '!28 Dec 2007'], ['AC-HE-HL-U509', '14', '1 Jul 2012', '!27 Dec 2008'], ['AC-HE-HL-U509', '13', '1 Jul 2013', 'empty']] },
      after: { head: ['product', 'cost', 'starts', 'ends'], rows: [['HL-U509', '12', '1 Jul 2011', '!30 Jun 2012'], ['HL-U509', '14', '1 Jul 2012', '!30 Jun 2013'], ['HL-U509', '13', '1 Jul 2013', 'still valid']] },
      sql: `SELECT
  SUBSTRING(prd_key, 7, LEN(prd_key)) AS prd_key,
  ISNULL(prd_cost, 0) AS prd_cost,
  CAST(prd_start_dt AS DATE) AS prd_start_dt,
  CAST(
    LEAD(prd_start_dt) OVER (
      PARTITION BY prd_key
      ORDER BY prd_start_dt
    ) - 1
  AS DATE) AS prd_end_dt
FROM bronze.crm_prd_info;`,
    },
    {
      tab: 'Rebuild the money', title: 'Totals that don’t add up', file: 'proc_load_silver.sql',
      text: 'Sales should be quantity times price. When a total is missing, negative or wrong, it is worked out again. When the price is the broken one, it comes from the total.',
      count: ['35', 'of 60,398 sales lines had a broken total or price'],
      before: { head: ['order', 'qty', 'price', 'sales'], rows: [['SO58335', '2', '35', '!35'], ['SO61570', '1', '9', '!-18'], ['SO61560', '1', '35', '!empty'], ['SO51387', '2', '!empty', '70'], ['SO58623', '1', '!-1701', '1701']] },
      after: { head: ['order', 'qty', 'price', 'sales'], rows: [['SO58335', '2', '35', '!70'], ['SO61570', '1', '9', '!9'], ['SO61560', '1', '35', '!35'], ['SO51387', '2', '!35', '70'], ['SO58623', '1', '!1701', '1701']] },
      sql: `SELECT sls_ord_num, sls_quantity,
  CASE
    WHEN sls_sales IS NULL
      OR sls_sales <= 0
      OR sls_sales != sls_quantity * ABS(sls_price)
    THEN sls_quantity * ABS(sls_price)
    ELSE sls_sales
  END AS sls_sales,
  CASE
    WHEN sls_price IS NULL OR sls_price <= 0
    THEN sls_sales / NULLIF(sls_quantity, 0)
    ELSE sls_price
  END AS sls_price
FROM bronze.crm_sales_details;`,
    },
    {
      tab: 'Settle an argument', title: 'Two systems, one answer', file: 'ddl_gold.sql',
      text: 'The CRM and the ERP both store gender, and they don’t always agree. The CRM is trusted first. The ERP speaks only where the CRM has nothing.',
      count: ['4,554', 'gaps in the CRM filled from the ERP, and 57 disagreements settled'],
      before: { head: ['customer', 'CRM says', 'ERP says'], rows: [['AW00011160', '!n/a', 'Male'], ['AW00018347', 'Female', '!Male'], ['AW00012145', '!n/a', '!n/a']] },
      after: { head: ['customer', 'gender', 'because'], rows: [['AW00011160', '!Male', 'only the ERP knew'], ['AW00018347', '!Female', 'the CRM wins'], ['AW00012145', 'n/a', 'nobody knew']] },
      sql: `SELECT
  ci.cst_key AS customer_number,
  CASE
    WHEN ci.cst_gndr != 'n/a' THEN ci.cst_gndr
    ELSE COALESCE(ca.gen, 'n/a')
  END AS gender
FROM silver.crm_cust_info ci
LEFT JOIN silver.erp_cust_az12 ca
  ON ci.cst_key = ca.cid;`,
    },
  ],
};

export const ask = {
  title: 'Then ask the star',
  text: 'Four business questions and their real answers from the sample files: 27,659 orders by 18,484 customers.',
  fine: 'These four queries were written for this page.',
  items: [
    {
      tab: 'What earns the money?', answer: 'Bikes bring in 96% of the money from 25% of the items sold.',
      head: ['Category', 'Items', 'Sales', ''],
      rows: [['Bikes', '15,205', '28,316,272', 0.965], ['Accessories', '36,112', '700,262', 0.024], ['Clothing', '9,106', '339,716', 0.012]],
      sql: `SELECT p.category,
  SUM(f.quantity)     AS items,
  SUM(f.sales_amount) AS sales
FROM gold.fact_sales f
JOIN gold.dim_products p
  ON p.product_key = f.product_key
GROUP BY p.category
ORDER BY sales DESC;`,
    },
    {
      tab: 'Why did 2013 jump?', answer: 'Orders grew six and a half times. The average order fell by more than half.',
      head: ['Year', 'Orders', 'Per order', 'Sales', ''],
      rows: [['2011', '2,216', '3,192', '7,075,088', 0.433], ['2012', '3,269', '1,787', '5,842,231', 0.357], ['2013', '21,287', '767', '16,344,878', 1]],
      sql: `SELECT YEAR(order_date) AS order_year,
  COUNT(DISTINCT order_number) AS orders,
  SUM(sales_amount)
    / COUNT(DISTINCT order_number) AS per_order,
  SUM(sales_amount) AS sales
FROM gold.fact_sales
WHERE order_date >= '2011-01-01'
  AND order_date <  '2014-01-01'
GROUP BY YEAR(order_date)
ORDER BY order_year;`,
    },
    {
      tab: 'Who comes back?', answer: '37% of customers ordered again, and they brought in 77% of the money.',
      head: ['Orders each', 'Customers', 'Sales', ''],
      rows: [['1', '11,619', '6,747,035', 0.422], ['2', '5,454', '15,977,430', 1], ['3 or more', '1,411', '6,631,785', 0.415]],
      sql: `WITH per_customer AS (
  SELECT customer_key,
    COUNT(DISTINCT order_number) AS orders,
    SUM(sales_amount)            AS sales
  FROM gold.fact_sales
  GROUP BY customer_key
), grouped AS (
  SELECT sales,
    CASE WHEN orders >= 3 THEN '3 or more'
         ELSE CAST(orders AS VARCHAR(9))
    END AS orders_each
  FROM per_customer
)
SELECT orders_each,
  COUNT(*)   AS customers,
  SUM(sales) AS sales
FROM grouped
GROUP BY orders_each
ORDER BY orders_each;`,
    },
    {
      tab: 'How did the year build?', answer: 'The last quarter earned almost twice what the first one did.',
      head: ['Quarter', 'Sales', 'So far', ''],
      rows: [['1', '2,678,708', '2,678,708', 0.503], ['2', '3,973,264', '6,651,972', 0.746], ['3', '4,364,829', '11,016,801', 0.819], ['4', '5,328,077', '16,344,878', 1]],
      sql: `WITH quarters AS (
  SELECT DATEPART(QUARTER, order_date) AS qtr,
    SUM(sales_amount) AS sales
  FROM gold.fact_sales
  WHERE YEAR(order_date) = 2013
  GROUP BY DATEPART(QUARTER, order_date)
)
SELECT qtr, sales,
  SUM(sales) OVER (ORDER BY qtr) AS so_far
FROM quarters
ORDER BY qtr;`,
    },
  ],
};
