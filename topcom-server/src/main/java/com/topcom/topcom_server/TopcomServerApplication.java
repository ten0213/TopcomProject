package com.topcom.topcom_server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class TopcomServerApplication implements org.springframework.boot.CommandLineRunner {

	@jakarta.annotation.Resource
	com.topcom.topcom_server.services.FilesStorageService storageService;

	public static void main(String[] args) {
		SpringApplication.run(TopcomServerApplication.class, args);
	}

	@Override
	public void run(String... arg) throws Exception {
		storageService.init();
	}

}
