"use client";

import React, { Fragment } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

// Một map để chuyển đổi các đoạn path "xấu" thành tên "đẹp"
const pathNameMap: { [key: string]: string } = {
  'pdf': 'PDF Tools',
  'merge-pdf': 'Merge PDF',
  'word': 'Word Tools',
  'generators': 'Generator Tools',
  // Add other mappings here if needed
};

// Hàm tiện ích để viết hoa chữ cái đầu
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function DynamicBreadcrumb() {
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter(Boolean); // Tách và loại bỏ các chuỗi rỗng

  // Luôn bắt đầu với "Home"
  const breadcrumbs = [
    { href: '/', label: 'Home' },
  ];

  // Xây dựng các breadcrumb item từ các đoạn path
  let currentPath = '';
  pathSegments.forEach(segment => {
    currentPath += `/${segment}`;
    const label = pathNameMap[segment] || capitalize(segment.replace(/-/g, ' '));
    breadcrumbs.push({ href: currentPath, label });
  });

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => (
          <Fragment key={breadcrumb.href}>
            <BreadcrumbItem>
              {index === breadcrumbs.length - 1 ? (
                // Item cuối cùng là trang hiện tại, không phải link
                <BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
              ) : (
                // Các item khác là link
                <BreadcrumbLink asChild>
                  <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}