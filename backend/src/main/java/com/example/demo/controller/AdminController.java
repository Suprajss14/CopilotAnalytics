package com.example.demo.controller;

import com.example.demo.entity.AllowedUser;
import com.example.demo.repository.AllowedUserRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AllowedUserRepository allowedUserRepository;

    @PostMapping("/upload-users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> uploadUsers(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
        }

        try (InputStream is = file.getInputStream(); Workbook workbook = new XSSFWorkbook(is)) {
            Sheet sheet = workbook.getSheetAt(0);
            List<AllowedUser> newUsers = new ArrayList<>();

            // Skip header row
            boolean firstRow = true;
            for (Row row : sheet) {
                if (firstRow) {
                    firstRow = false;
                    continue;
                }

                Cell empIdCell = row.getCell(0);
                Cell nameCell = row.getCell(1);

                if (empIdCell != null && nameCell != null) {
                    String empId = getCellValueAsString(empIdCell);
                    String name = getCellValueAsString(nameCell);

                    if (!empId.isEmpty() && !name.isEmpty()
                            && !allowedUserRepository.findByEmployeeId(empId).isPresent()) {
                        AllowedUser user = new AllowedUser();
                        user.setEmployeeId(empId);
                        user.setName(name);
                        newUsers.add(user);
                    }
                }
            }

            if (!newUsers.isEmpty()) {
                allowedUserRepository.saveAll(newUsers);
            }

            return ResponseEntity
                    .ok(Map.of("message", "Successfully uploaded " + newUsers.size() + " new pre-approved users."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", "Error parsing Excel file: " + e.getMessage()));
        }
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null)
            return "";
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                return String.valueOf((long) cell.getNumericCellValue());
            default:
                return "";
        }
    }
}
